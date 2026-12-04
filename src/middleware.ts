import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { COOKIE, tokenValido } from './lib/sesion';

// Guarda del panel: todo /admin y /api/admin pide sesión, salvo la pantalla de
// ingreso. El resto del sitio (estático) no pasa por acá.
const LIBRES = new Set(['/admin/ingresar', '/admin/ingresar/', '/api/admin/ingresar']);

export const onRequest = defineMiddleware(async (ctx, next) => {
  const { pathname } = ctx.url;
  const esPanel = pathname === '/admin' || pathname.startsWith('/admin/');
  const esApi = pathname.startsWith('/api/admin/');
  if (ctx.isPrerendered || (!esPanel && !esApi)) return next();

  if (!LIBRES.has(pathname)) {
    const ok = env.SESION_SECRET && (await tokenValido(env.SESION_SECRET, ctx.cookies.get(COOKIE)?.value));
    if (!ok) {
      if (esApi) return Response.json({ error: 'Sesión vencida. Volvé a ingresar.' }, { status: 401 });
      return ctx.redirect('/admin/ingresar');
    }
  }

  const res = await next();
  // El panel nunca se indexa ni se guarda en caché.
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  res.headers.set('Cache-Control', 'no-store');
  return res;
});
