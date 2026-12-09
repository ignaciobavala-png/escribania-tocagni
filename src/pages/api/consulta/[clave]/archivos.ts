import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { auditar, nombreTramite, numeroConsulta } from '../../../../lib/consultas';
import { MAX_BYTES, MAX_POR_CONSULTA, esClave, nombreSeguro, tamanoLegible, tipoReal } from '../../../../lib/archivos';
import { avisarALaEscribania } from '../../../../lib/notificar';

// Endpoint PÚBLICO: lo llama el formulario de /consulta/<clave>/ (multipart, sin JS).
// La clave es la única credencial, así que todo se valida acá: tipo por los bytes
// (no por la extensión), tamaño, cantidad por consulta y estado.
export const prerender = false;

export const POST: APIRoute = async ({ params, request, redirect, url }) => {
  const clave = params.clave;
  const volver = (q: string) => redirect(`/consulta/${clave}/?${q}`, 303);
  if (!esClave(clave) || !env.DB) return new Response('No encontrada.', { status: 404 });

  if (env.LIMITE_CHAT) {
    const ip = request.headers.get('cf-connecting-ip') ?? 'sin-ip';
    const { success } = await env.LIMITE_CHAT.limit({ key: `archivos:${ip}` });
    if (!success) return volver('error=limite');
  }

  const c = await env.DB.prepare('SELECT id, numero, nombre, tramite, estado FROM consultas WHERE clave = ?')
    .bind(clave)
    .first<{ id: string; numero: number | null; nombre: string; tramite: string | null; estado: string }>();
  if (!c) return new Response('No encontrada.', { status: 404 });
  if (c.estado === 'cerrada') return volver('error=cerrada');
  if (!env.ARCHIVOS) return volver('error=falla');

  // Antes de leer el cuerpo: si declara más de lo que pueden pesar 5 archivos, ni se mira.
  if (Number(request.headers.get('content-length') ?? 0) > MAX_POR_CONSULTA * MAX_BYTES + 64 * 1024) return volver('error=grande');

  const form = await request.formData().catch(() => null);
  if (!form) return volver('error=falla');
  if (form.get('acepta') !== '1') return volver('error=acepta');
  const files = form.getAll('archivos').filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return volver('error=vacio');

  const previos = await env.DB.prepare('SELECT count(*) AS n FROM archivos WHERE consulta_id = ? AND borrado IS NULL').bind(c.id).first<{ n: number }>();
  if ((previos?.n ?? 0) + files.length > MAX_POR_CONSULTA) return volver('error=cantidad');
  if (files.some((f) => f.size > MAX_BYTES)) return volver('error=grande');

  // Todos se validan antes de guardar ninguno: o entran todos o ninguno.
  const listos: { id: string; nombre: string; tipo: string; datos: ArrayBuffer }[] = [];
  for (const f of files) {
    const datos = await f.arrayBuffer();
    const tipo = tipoReal(new Uint8Array(datos, 0, Math.min(8, datos.byteLength)));
    if (!tipo) return volver('error=tipo');
    listos.push({ id: crypto.randomUUID(), nombre: nombreSeguro(f.name), tipo, datos });
  }

  try {
    for (const a of listos) {
      const r2Clave = `consultas/${c.id}/${a.id}`;
      await env.ARCHIVOS.put(r2Clave, a.datos, { httpMetadata: { contentType: a.tipo } });
      await env.DB.prepare('INSERT INTO archivos (id, consulta_id, nombre, tipo, tamano, r2_clave) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(a.id, c.id, a.nombre, a.tipo, a.datos.byteLength, r2Clave)
        .run();
    }
  } catch (e) {
    console.error('[archivos] no se pudo guardar:', e);
    await auditar(env.DB, 'sistema', 'archivo_fallido', c.id, { error: String(e) });
    return volver('error=falla');
  }
  await auditar(env.DB, 'consulta-web', 'archivos_subidos', c.id, { cantidad: listos.length });

  if (env.EMAIL) {
    try {
      await avisarALaEscribania(
        env.EMAIL,
        `Documentación · Consulta Nº ${numeroConsulta(c.numero)} · ${c.nombre}`,
        [
          `${c.nombre} mandó ${listos.length === 1 ? 'un archivo' : `${listos.length} archivos`} para su consulta Nº ${numeroConsulta(c.numero)} (${nombreTramite(c.tramite)}):`,
          '',
          ...listos.map((a) => `- ${a.nombre} (${tamanoLegible(a.datos.byteLength)})`),
          '',
          `Descargarlos desde el panel: ${new URL(`/admin/consultas/${c.id}`, url.origin).href}`,
        ].join('\n'),
      );
    } catch (e) {
      console.error('[archivos] no se pudo mandar el aviso:', e);
      await auditar(env.DB, 'sistema', 'aviso_fallido', c.id, { error: String(e) });
    }
  }
  return volver(`ok=${listos.length}`);
};
