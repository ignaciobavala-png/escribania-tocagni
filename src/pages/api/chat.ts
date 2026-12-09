import type { APIRoute } from 'astro';
import { streamText, generateText, convertToModelMessages, tool, jsonSchema, type UIMessage } from 'ai';
import { createWorkersAI } from 'workers-ai-provider';
import { env, waitUntil } from 'cloudflare:workers';
import { buildSystemPrompt } from '../../data/agente';
import { tramites } from '../../data/tramites';
import { TRAMITES, esTramite, type LineaTranscript, type Urgencia } from '../../lib/consultas';

// Ruta on-demand: el resto del sitio sigue pre-renderizado a estatico.
export const prerender = false;

// Topes defensivos: el endpoint es publico y pago. Recorta el historial y el
// largo de cada mensaje para que un abuso no se traduzca en una factura.
const MAX_MENSAJES = 16;
const MAX_CHARS = 2000;

const MODELO = '@cf/deepseek-ai/deepseek-v4.1-flash-1017';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function sanear(messages: UIMessage[]): UIMessage[] {
  return messages
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .slice(-MAX_MENSAJES)
    .map((m) => ({
      ...m,
      parts: m.parts.map((p) =>
        p.type === 'text' ? { ...p, text: p.text.slice(0, MAX_CHARS) } : p,
      ),
    }));
}

const textoDe = (m: UIMessage) => m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('').trim();

// El modelo la usa para mostrar el formulario de datos cuando hay interés real.
// NO recibe ni devuelve datos personales: nombre y contacto los pide el widget
// y van directo a /api/consulta, sin pasar por el modelo.
const ofrecerRegistro = tool({
  description:
    'Muestra un formulario para que la persona deje su nombre y contacto y la escribanía la contacte. Usala SOLO cuando la persona pide avanzar: un presupuesto, un turno, mandar documentación o que la contacten. NO la uses si solo pregunta qué se necesita, cuánto tarda o cómo funciona un trámite: ahí respondé y ofrecé registrar la consulta con palabras. Nunca incluyas nombres, teléfonos, mails, DNI ni montos en los argumentos.',
  inputSchema: jsonSchema<{ tramite: string; urgencia: Urgencia; resumen: string }>({
    type: 'object',
    properties: {
      tramite: { type: 'string', enum: [...TRAMITES], description: 'El trámite que mejor encaja, u "otro".' },
      urgencia: { type: 'string', enum: ['baja', 'normal', 'alta'], description: 'alta solo si hay una fecha límite próxima.' },
      resumen: { type: 'string', description: 'Resumen de 1 a 2 oraciones del caso, sin datos personales.' },
    },
    required: ['tramite', 'urgencia', 'resumen'],
    additionalProperties: false,
  }),
  // Nada que ejecutar: el widget dibuja el formulario a partir de los argumentos.
  execute: async () => ({ mostrado: true }),
});

const PROMPT_REGISTRO = `

[CONSULTAS]
- Primero respondé lo que pregunta. Usá la herramienta ofrecer_registro cuando
  la persona quiera avanzar: pide presupuesto o turno, quiere mandar
  documentación o que la contacten, o ya contó su caso y pregunta qué sigue.
  Si solo pregunta qué se necesita o cómo funciona un trámite, respondé y cerrá
  ofreciendo dejar la consulta registrada, sin mostrar el formulario todavía.
  Antes de usarla escribí una oración breve invitándola a dejar sus datos. Sus
  datos los recibe solo la escribanía.
- No pidas nombre, teléfono ni mail en el chat: para eso está el formulario.
- No la uses para preguntas generales, ni más de una vez por conversación.
- Si la persona prefiere WhatsApp, pasale el link igual.
- Nunca digas que vos le vas a pasar costos, tiempos ni presupuestos: eso lo
  hace la escribanía después de ver el caso.
- Si quiere mandar documentos: no se adjuntan en el chat. Al registrar la
  consulta recibe un enlace personal para subirlos (PDF, JPG o PNG).
- Si ya tiene una consulta registrada: vos no podés ver consultas ni su estado.
  Contale que con el enlace personal de su constancia (también le llegó por
  mail si dejó uno) puede ver el estado y mandar documentación, y que si no lo
  tiene escriba por WhatsApp con su número de consulta. No uses el formulario.

[FORMATO]
- Texto simple. Podés usar **negrita** para un dato clave y listas con guiones
  cuando enumeres requisitos. Nada de títulos ni tablas.
- Los links van completos, tal cual figuran en este documento.`;

// Página desde la que escribe la persona: si es la de un trámite, el asistente
// lo sabe y no le pregunta de qué trámite se trata.
function contextoDePagina(pagina: string | null): string {
  const slug = pagina?.match(/^\/tramites\/([^/]+)\/?$/)?.[1];
  const t = slug ? tramites.find((x) => x.slug === slug) : undefined;
  if (!t) return '';
  return `\n\n[CONTEXTO]\nLa persona abrió el chat desde la página de "${t.nombre}". Si su consulta es ambigua, asumí que es sobre ese trámite.`;
}

// Clasifica la conversación en un trámite. Corre en segundo plano, después de
// responder, y solo cuando hace falta (ver `registrar`).
async function clasificar(ai: ReturnType<typeof createWorkersAI>, lineas: LineaTranscript[]) {
  const opciones = tramites.map((t) => `${t.slug}: ${t.nombre}`).join('\n');
  const charla = lineas.map((l) => `${l.rol}: ${l.texto}`).join('\n').slice(-4000);
  const { text } = await generateText({
    model: ai(MODELO, { reasoning_effort: 'none' as unknown as null }),
    system: `Clasificás consultas de una escribanía. Respondé SOLO con uno de estos códigos, sin nada más:\n${opciones}\notro: cualquier otra cosa o todavía no está claro`,
    prompt: charla,
    maxOutputTokens: 20,
  });
  const slug = text.trim().toLowerCase().replace(/[^a-z-]/g, '');
  return esTramite(slug) ? slug : null;
}

async function registrar(opts: {
  ai: ReturnType<typeof createWorkersAI>;
  id: string;
  pagina: string | null;
  messages: UIMessage[];
  respuesta: string;
  tramiteDelFormulario: string | null;
}) {
  const db = env.DB;
  if (!db) return;
  const lineas: LineaTranscript[] = opts.messages
    .map((m) => ({ rol: m.role === 'user' ? 'persona' : 'asistente', texto: textoDe(m) }) as LineaTranscript)
    .filter((l) => l.texto);
  if (opts.respuesta.trim()) lineas.push({ rol: 'asistente', texto: opts.respuesta.trim() });
  const mensajes = lineas.filter((l) => l.rol === 'persona').length;

  const previa = await db
    .prepare(
      `INSERT INTO conversaciones (id, pagina, mensajes, transcript) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT (id) DO UPDATE SET
         actualizada = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'),
         mensajes = excluded.mensajes,
         transcript = excluded.transcript
       RETURNING tramite`,
    )
    .bind(opts.id, opts.pagina, mensajes, JSON.stringify(lineas))
    .first<{ tramite: string | null }>();

  // Si el modelo ya ofreció el formulario, su trámite manda. Si no, se clasifica
  // al primer mensaje y se revisa al 3º y al 6º (la consulta se va aclarando).
  let tramite = opts.tramiteDelFormulario;
  if (!tramite && (!previa?.tramite || previa.tramite === 'otro' || mensajes === 3 || mensajes === 6)) {
    tramite = await clasificar(opts.ai, lineas).catch(() => null);
  }
  if (tramite && tramite !== previa?.tramite) {
    await db.prepare('UPDATE conversaciones SET tramite = ? WHERE id = ?').bind(tramite, opts.id).run();
  }
}

export const POST: APIRoute = async ({ request }) => {
  // Freno por IP antes de gastar un solo token. En local el binding no existe y se saltea.
  if (env.LIMITE_CHAT) {
    const ip = request.headers.get('cf-connecting-ip') ?? 'sin-ip';
    const { success } = await env.LIMITE_CHAT.limit({ key: ip });
    if (!success) {
      return Response.json({ error: 'Estás escribiendo muy rápido. Probá de nuevo en un minuto.' }, { status: 429 });
    }
  }

  // Sin el binding (p. ej. un wrangler.jsonc sin "ai") se corta aca con un
  // mensaje explicito, en vez de que el asistente quede mudo.
  if (!env.AI) {
    return Response.json(
      { error: 'El asistente no está configurado (falta el binding AI).' },
      { status: 500 },
    );
  }

  let body: { messages?: UIMessage[]; conversacionId?: unknown; pagina?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Cuerpo inválido.' }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? sanear(body.messages) : [];
  if (messages.length === 0) {
    return Response.json({ error: 'No hay mensajes.' }, { status: 400 });
  }
  const conversacionId = typeof body.conversacionId === 'string' && UUID.test(body.conversacionId) ? body.conversacionId : null;
  const pagina = typeof body.pagina === 'string' && body.pagina.startsWith('/') ? body.pagina.slice(0, 200) : null;

  const workersai = createWorkersAI({ binding: env.AI });

  const result = streamText({
    // Workers AI (antes DeepSeek directo). Solo en plan Workers Paid.
    // Sin razonamiento: es un bot de FAQ, ahorra latencia y tokens. DeepSeek
    // V4.1 en Workers AI solo lo apaga con 'none' (null no alcanza), y los
    // tipos del provider no lo listan: de ahi el cast.
    model: workersai(MODELO, {
      reasoning_effort: 'none' as unknown as null,
    }),
    system: buildSystemPrompt() + PROMPT_REGISTRO + contextoDePagina(pagina),
    messages: await convertToModelMessages(messages),
    tools: { ofrecer_registro: ofrecerRegistro },
    maxOutputTokens: 700,
    onEnd: ({ text, toolCalls }) => {
      if (!conversacionId) return;
      const llamada = toolCalls.find((c) => c.toolName === 'ofrecer_registro');
      const t = (llamada?.input as { tramite?: unknown } | undefined)?.tramite;
      // Registrar nunca debe romper la respuesta: corre después y se traga sus errores.
      waitUntil(
        registrar({
          ai: workersai,
          id: conversacionId,
          pagina,
          messages,
          respuesta: text,
          tramiteDelFormulario: esTramite(t) ? t : null,
        }).catch((e) => console.error('[chat] no se pudo registrar la conversación:', e)),
      );
    },
    onError: ({ error }) => {
      console.error('[chat] error de Workers AI:', error);
    },
  });

  return result.toUIMessageStreamResponse();
};
