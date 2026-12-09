import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { URGENCIAS, auditar, esTramite, esUrgencia, nombreTramite, numeroConsulta } from '../../lib/consultas';
import { avisarALaEscribania, escribirALaPersona } from '../../lib/notificar';
import { enlaceConsulta, nuevaClave } from '../../lib/archivos';
import { cuestionarioDe } from '../../data/cuestionarios';
import { validar, type Respuesta } from '../../lib/cuestionario';

// Endpoint PÚBLICO: lo llama el formulario que el asistente muestra en el chat.
// El nombre y el contacto viajan acá y NUNCA pasan por el modelo. Como
// cualquiera puede pegarle, se defiende solo.
export const prerender = false;

// Tope global por hora: corta una inundación de consultas falsas (y, cuando
// esté el mail, de avisos). Pasado el tope se deriva a WhatsApp.
const MAX_POR_HORA = 20;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const limpiar = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export const POST: APIRoute = async ({ request, url }) => {
  if (env.LIMITE_CHAT) {
    const ip = request.headers.get('cf-connecting-ip') ?? 'sin-ip';
    const { success } = await env.LIMITE_CHAT.limit({ key: `consulta:${ip}` });
    if (!success) {
      return Response.json({ error: 'Enviaste varias consultas seguidas. Probá en un minuto o escribinos por WhatsApp.' }, { status: 429 });
    }
  }
  if (!env.DB) return Response.json({ error: 'No pudimos guardar la consulta. Escribinos por WhatsApp.' }, { status: 500 });

  let b: Record<string, unknown>;
  try {
    b = await request.json();
  } catch {
    return Response.json({ error: 'Cuerpo inválido.' }, { status: 400 });
  }

  // Campo trampa: un humano no lo ve ni lo completa. Se responde "ok" igual para no dar pistas.
  if (limpiar(b.web, 100)) return Response.json({ ok: true });

  const nombre = limpiar(b.nombre, 120);
  const contacto = limpiar(b.contacto, 120);
  if (!nombre) return Response.json({ error: 'Falta tu nombre.' }, { status: 400 });
  const esMail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto);
  const esTel = (contacto.match(/\d/g) ?? []).length >= 8;
  if (!esMail && !esTel) {
    return Response.json({ error: 'Dejanos un teléfono o un mail válido para poder responderte.' }, { status: 400 });
  }
  if (b.acepta !== true) {
    return Response.json({ error: 'Necesitamos tu conformidad para guardar tus datos.' }, { status: 400 });
  }

  const tramite = esTramite(b.tramite) ? b.tramite : null;
  const urgencia = esUrgencia(b.urgencia) ? b.urgencia : 'normal';
  const resumen = limpiar(b.resumen, 1000) || null;
  const conversacionId = typeof b.conversacionId === 'string' && UUID.test(b.conversacionId) ? b.conversacionId : null;

  // Cuestionario del trámite: la tarjeta lo manda junto con los datos. Si el
  // trámite lo tiene y vino, se valida; si no vino (consulta sin trámite claro,
  // versión vieja del widget), la consulta entra igual y se responde en el enlace.
  const cuestionario = cuestionarioDe(tramite);
  let respuestas: Respuesta[] | null = null;
  if (cuestionario && b.respuestas && typeof b.respuestas === 'object') {
    const r = validar(cuestionario, b.respuestas as Record<string, unknown>);
    if (!r.ok) return Response.json({ error: r.error }, { status: 400 });
    respuestas = r.respuestas.length ? r.respuestas : null;
  }

  const recientes = await env.DB.prepare(
    `SELECT count(*) AS n FROM consultas WHERE creada > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hour')`,
  ).first<{ n: number }>();
  if ((recientes?.n ?? 0) >= MAX_POR_HORA) {
    return Response.json({ error: 'Hay muchas consultas en este momento. Escribinos por WhatsApp.' }, { status: 429 });
  }

  const id = crypto.randomUUID();
  // Clave del enlace para volver (mandar documentos, ver el estado): no se adivina como el número.
  const clave = nuevaClave();
  // El número sale en la misma sentencia (D1 serializa las escrituras, así que no se repite).
  const [insercion] = await env.DB.batch<{ numero: number; creada: string }>([
    env.DB.prepare(
      `INSERT INTO consultas (id, numero, clave, nombre, contacto, tramite, urgencia, resumen, conversacion_id, cuestionario, cuestionario_respondido)
       VALUES (?, (SELECT coalesce(max(numero), 0) + 1 FROM consultas), ?, ?, ?, ?, ?, ?, ?, ?,
               CASE WHEN ? IS NULL THEN NULL ELSE strftime('%Y-%m-%dT%H:%M:%SZ', 'now') END)
       RETURNING numero, creada`,
    ).bind(id, clave, nombre, contacto, tramite, urgencia, resumen, conversacionId, respuestas && JSON.stringify(respuestas), respuestas && 1),
    // Si la conversación todavía no se registró (carrera con el chat), el UPDATE no hace nada:
    // el panel igual la encuentra por consultas.conversacion_id.
    env.DB.prepare('UPDATE conversaciones SET consulta_id = ? WHERE id = ?').bind(id, conversacionId),
  ]);
  const numero = insercion.results[0]?.numero ?? 0;
  const creada = insercion.results[0]?.creada ?? new Date().toISOString();
  await auditar(env.DB, 'chat-web', 'consulta_creada', id, { tramite, numero });

  // Si el mail falla, la consulta igual queda guardada y visible en el panel.
  if (env.EMAIL) {
    try {
      await avisarALaEscribania(
        env.EMAIL,
        `Consulta Nº ${numeroConsulta(numero)} · ${nombreTramite(tramite)} · ${nombre}`,
        [
          'Llegó una consulta desde el asistente de la web.',
          '',
          `Nombre: ${nombre}`,
          `Contacto: ${contacto}`,
          `Trámite: ${nombreTramite(tramite)}`,
          `Urgencia: ${URGENCIAS[urgencia]}`,
          '',
          ...(respuestas ? ['Respuestas sobre el trámite:', ...respuestas.map((x) => `- ${x.pregunta} ${x.respuesta}`), ''] : []),
          resumen ? `Resumen del asistente:\n${resumen}` : 'Sin resumen.',
          '',
          `Verla en el panel (con la conversación completa): ${new URL(`/admin/consultas/${id}`, url.origin).href}`,
        ].join('\n'),
      );
    } catch (e) {
      console.error('[consulta] no se pudo mandar el aviso:', e);
      await auditar(env.DB, 'sistema', 'aviso_fallido', id, { error: String(e) });
    }
  }
  const enlace = enlaceConsulta(clave, url.origin);

  // Si dejó un mail, le llega su constancia con el enlace: es la forma de no perderlo.
  if (env.EMAIL && esMail) {
    try {
      await escribirALaPersona(
        env.EMAIL,
        contacto,
        `Consulta Nº ${numeroConsulta(numero)} · Escribanía Tocagni`,
        [
          `Hola ${nombre.split(/\s+/)[0]},`,
          '',
          `Registramos tu consulta Nº ${numeroConsulta(numero)}${tramite && tramite !== 'otro' ? ` (${nombreTramite(tramite)})` : ''}.`,
          'La escribanía se va a comunicar con vos de lunes a viernes de 10 a 18 hs.',
          '',
          cuestionario && !respuestas
            ? 'Desde este enlace podés responder unas preguntas cortas sobre tu trámite, mandarnos documentación y ver en qué estado está tu consulta:'
            : 'Desde este enlace podés mandarnos documentación y ver en qué estado está tu consulta:',
          enlace,
          '',
          'Guardalo: es personal y no hace falta contraseña.',
          '',
          'Escribanía Tocagni',
          'Av. del Libertador 6328, piso 5º of. 501 - C.A.B.A.',
        ].join('\n'),
      );
    } catch (e) {
      console.error('[consulta] no se pudo mandar la constancia:', e);
      await auditar(env.DB, 'sistema', 'constancia_fallida', id, { error: String(e) });
    }
  }
  return Response.json({ ok: true, numero: numeroConsulta(numero), creada, tramite: tramite ? nombreTramite(tramite) : null, enlace, porMail: esMail });
};
