import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { auditar, nombreTramite, numeroConsulta } from '../../../../lib/consultas';
import { esClave } from '../../../../lib/archivos';
import { validar } from '../../../../lib/cuestionario';
import { cuestionarioDe } from '../../../../data/cuestionarios';
import { avisarALaEscribania } from '../../../../lib/notificar';

// Endpoint PÚBLICO: guarda las respuestas del cuestionario del trámite.
// Lo llaman dos lugares, con la clave del enlace personal como única credencial:
//   - la tarjeta del chat (JSON: { respuestas: { <id>: <valor> } }) → responde JSON;
//   - el formulario de /consulta/<clave>/ (sin JS, campos `r_<id>`) → redirige a la página.
// Se puede volver a mandar mientras la consulta no esté cerrada: pisa lo anterior.
export const prerender = false;

export const POST: APIRoute = async ({ params, request, redirect, url }) => {
  const clave = params.clave;
  const esJson = (request.headers.get('content-type') ?? '').includes('application/json');
  const fallar = (codigo: string, mensaje: string, status = 400) =>
    esJson ? Response.json({ error: mensaje }, { status }) : redirect(`/consulta/${clave}/?cerror=${codigo}#cuestionario`, 303);

  if (!esClave(clave) || !env.DB) return new Response('No encontrada.', { status: 404 });

  if (env.LIMITE_CHAT) {
    const ip = request.headers.get('cf-connecting-ip') ?? 'sin-ip';
    const { success } = await env.LIMITE_CHAT.limit({ key: `cuestionario:${ip}` });
    if (!success) return fallar('limite', 'Mandaste varias veces seguidas. Probá de nuevo en un minuto.', 429);
  }

  const c = await env.DB.prepare('SELECT id, numero, nombre, tramite, estado, cuestionario FROM consultas WHERE clave = ?')
    .bind(clave)
    .first<{ id: string; numero: number | null; nombre: string; tramite: string | null; estado: string; cuestionario: string | null }>();
  if (!c) return new Response('No encontrada.', { status: 404 });
  if (c.estado === 'cerrada') return fallar('cerrada', 'La consulta está cerrada.');
  const cuestionario = cuestionarioDe(c.tramite);
  if (!cuestionario) return fallar('falla', 'Este trámite no tiene cuestionario.');

  // Las dos formas de llegar terminan en el mismo { id: valor }.
  let entrada: Record<string, unknown> = {};
  if (esJson) {
    const b = (await request.json().catch(() => null)) as { respuestas?: unknown } | null;
    if (b && typeof b.respuestas === 'object' && b.respuestas) entrada = b.respuestas as Record<string, unknown>;
  } else {
    const form = await request.formData().catch(() => null);
    if (!form) return fallar('falla', 'No pudimos leer las respuestas.');
    for (const p of cuestionario.preguntas) entrada[p.id] = form.get(`r_${p.id}`);
  }

  const r = validar(cuestionario, entrada);
  if (!r.ok) return esJson ? Response.json({ error: r.error }, { status: 400 }) : fallar('incompleto', r.error);

  await env.DB.prepare(
    `UPDATE consultas SET cuestionario = ?, cuestionario_respondido = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?`,
  )
    .bind(JSON.stringify(r.respuestas), c.id)
    .run();
  const corrige = c.cuestionario !== null;
  await auditar(env.DB, 'consulta-web', corrige ? 'cuestionario_corregido' : 'cuestionario_respondido', c.id, {});

  if (env.EMAIL) {
    try {
      await avisarALaEscribania(
        env.EMAIL,
        `Cuestionario${corrige ? ' (corregido)' : ''} · Consulta Nº ${numeroConsulta(c.numero)} · ${c.nombre}`,
        [
          `${c.nombre} ${corrige ? 'corrigió' : 'respondió'} el cuestionario de su consulta Nº ${numeroConsulta(c.numero)} (${nombreTramite(c.tramite)}):`,
          '',
          ...r.respuestas.map((x) => `${x.pregunta}\n  ${x.respuesta}`),
          '',
          `Verla en el panel: ${new URL(`/admin/consultas/${c.id}`, url.origin).href}`,
        ].join('\n'),
      );
    } catch (e) {
      console.error('[cuestionario] no se pudo mandar el aviso:', e);
      await auditar(env.DB, 'sistema', 'aviso_fallido', c.id, { error: String(e) });
    }
  }

  return esJson ? Response.json({ ok: true }) : redirect(`/consulta/${clave}/?cuestionario=ok#cuestionario`, 303);
};
