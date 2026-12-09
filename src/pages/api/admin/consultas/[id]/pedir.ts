import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { auditar } from '../../../../../lib/consultas';
import { nuevaClave } from '../../../../../lib/archivos';

export const prerender = false;

// "Pedir documentación": pasa la consulta a "Esperando documentación" y, si es
// anterior al 2026-12-09 y no tiene enlace, se lo genera. Vuelve al detalle con
// ?pedido=1, donde están los botones con el mensaje y el enlace ya escritos.
export const POST: APIRoute = async ({ params, redirect }) => {
  const id = params.id ?? '';
  const r = await env.DB.prepare(
    "UPDATE consultas SET estado = 'esperando_documentacion', clave = coalesce(clave, ?) WHERE id = ? AND estado != 'cerrada'",
  )
    .bind(nuevaClave(), id)
    .run();
  if (r.meta.changes) await auditar(env.DB, 'panel', 'documentacion_pedida', id);
  return redirect(`/admin/consultas/${id}?pedido=1`, 303);
};
