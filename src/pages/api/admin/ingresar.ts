import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { COOKIE, DURACION_SEG, contraseniaCorrecta, crearToken, demasiadosIntentos, registrarFallo } from '../../../lib/sesion';
import { auditar } from '../../../lib/consultas';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  if (!env.ADMIN_PASSWORD || !env.SESION_SECRET || !env.DB) return redirect('/admin/ingresar?error=config', 303);
  const ip = request.headers.get('cf-connecting-ip') ?? 'sin-ip';

  if (await demasiadosIntentos(env.DB, ip)) return redirect('/admin/ingresar?error=bloqueado', 303);

  const form = await request.formData().catch(() => null);
  const clave = String(form?.get('clave') ?? '').slice(0, 200);
  if (!(await contraseniaCorrecta(env.ADMIN_PASSWORD, clave))) {
    await registrarFallo(env.DB, ip);
    return redirect('/admin/ingresar?error=clave', 303);
  }

  cookies.set(COOKIE, await crearToken(env.SESION_SECRET), {
    path: '/',
    httpOnly: true,
    secure: new URL(request.url).protocol === 'https:',
    sameSite: 'strict',
    maxAge: DURACION_SEG,
  });
  await auditar(env.DB, 'panel', 'ingreso', undefined, { ip });
  return redirect('/admin/', 303);
};
