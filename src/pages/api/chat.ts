import type { APIRoute } from 'astro';
import { streamText, convertToModelMessages, type UIMessage } from 'ai';
import { createWorkersAI } from 'workers-ai-provider';
import { env } from 'cloudflare:workers';
import { buildSystemPrompt } from '../../data/agente';

// Ruta on-demand: el resto del sitio sigue pre-renderizado a estatico.
export const prerender = false;

// Topes defensivos: el endpoint es publico y pago. Recorta el historial y el
// largo de cada mensaje para que un abuso no se traduzca en una factura.
const MAX_MENSAJES = 16;
const MAX_CHARS = 2000;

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

  let body: { messages?: UIMessage[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Cuerpo inválido.' }, { status: 400 });
  }

  const messages = Array.isArray(body.messages) ? sanear(body.messages) : [];
  if (messages.length === 0) {
    return Response.json({ error: 'No hay mensajes.' }, { status: 400 });
  }

  const workersai = createWorkersAI({ binding: env.AI });

  const result = streamText({
    // Workers AI (antes DeepSeek directo). Solo en plan Workers Paid.
    // Sin razonamiento: es un bot de FAQ, ahorra latencia y tokens. DeepSeek
    // V4.1 en Workers AI solo lo apaga con 'none' (null no alcanza), y los
    // tipos del provider no lo listan: de ahi el cast.
    model: workersai('@cf/deepseek-ai/deepseek-v4.1-flash-1017', {
      reasoning_effort: 'none' as unknown as null,
    }),
    system: buildSystemPrompt(),
    messages: await convertToModelMessages(messages),
    maxOutputTokens: 700,
    onError: ({ error }) => {
      console.error('[chat] error de Workers AI:', error);
    },
  });

  return result.toUIMessageStreamResponse();
};
