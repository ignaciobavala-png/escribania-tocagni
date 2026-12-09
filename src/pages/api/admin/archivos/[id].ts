import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { auditar } from '../../../../lib/consultas';

export const prerender = false;

type Fila = { id: string; consulta_id: string; nombre: string; tipo: string; r2_clave: string; borrado: string | null };
const fila = (id: string) => env.DB.prepare('SELECT id, consulta_id, nombre, tipo, r2_clave, borrado FROM archivos WHERE id = ?').bind(id).first<Fila>();

// Descarga de un archivo adjunto. Solo con sesión del panel (middleware): el
// bucket no tiene acceso público. Se abre en el navegador (PDF e imágenes se
// leen ahí mismo); el `sandbox` impide que un archivo armado ejecute nada.
export const GET: APIRoute = async ({ params }) => {
  const a = await fila(params.id ?? '');
  if (!a || a.borrado) return new Response('El archivo no existe o ya se borró.', { status: 404 });
  const obj = await env.ARCHIVOS.get(a.r2_clave);
  if (!obj) return new Response('El archivo no está en el almacenamiento.', { status: 404 });
  await auditar(env.DB, 'panel', 'archivo_descargado', a.consulta_id, { archivo: a.id });
  return new Response(obj.body, {
    headers: {
      'Content-Type': a.tipo,
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(a.nombre)}`,
      'Content-Security-Policy': 'sandbox',
      'X-Content-Type-Options': 'nosniff',
    },
  });
};

// Borrar a mano (por ejemplo, si la persona lo pide). La fila queda con fecha de
// borrado para que se vea que existió.
export const POST: APIRoute = async ({ params, redirect }) => {
  const a = await fila(params.id ?? '');
  if (!a) return Response.json({ error: 'No existe el archivo.' }, { status: 404 });
  if (!a.borrado) {
    await env.ARCHIVOS.delete(a.r2_clave);
    await env.DB.prepare("UPDATE archivos SET borrado = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?").bind(a.id).run();
    await auditar(env.DB, 'panel', 'archivo_borrado', a.consulta_id, { archivo: a.id });
  }
  return redirect(`/admin/consultas/${a.consulta_id}?borrado=1`, 303);
};
