import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { auditar, esEstado } from '../../../../../lib/consultas';

export const prerender = false;

// Cambia estado y nota de una consulta. Lo llama el formulario del detalle (POST, sin JS).
export const POST: APIRoute = async ({ params, request, redirect }) => {
  const id = params.id ?? '';
  const form = await request.formData().catch(() => null);
  const estado = form?.get('estado');
  const nota = String(form?.get('nota') ?? '').slice(0, 4000);
  if (!esEstado(estado)) return Response.json({ error: 'Estado inválido.' }, { status: 400 });

  const r = await env.DB.prepare('UPDATE consultas SET estado = ?, nota = ? WHERE id = ?').bind(estado, nota || null, id).run();
  if (!r.meta.changes) return Response.json({ error: 'No existe la consulta.' }, { status: 404 });
  await auditar(env.DB, 'panel', 'consulta_actualizada', id, { estado });
  return redirect(`/admin/consultas/${id}?ok=1`, 303);
};
