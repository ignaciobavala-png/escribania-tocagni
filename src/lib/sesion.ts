// Sesión del panel /admin: una contraseña compartida (secret ADMIN_PASSWORD) y
// una cookie firmada con HMAC (secret SESION_SECRET). Sin base de datos de
// usuarios: es un panel para un solo estudio.
//
// Decidido el 2026-12-04 con Ignacio: contraseña simple en vez de Cloudflare
// Access. El freno contra quien prueba contraseñas está en `demasiadosIntentos`.

export const COOKIE = 'tocagni_admin';
export const DURACION_SEG = 30 * 24 * 60 * 60; // 30 días

const enc = new TextEncoder();

async function clave(secret: string) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ]);
}

const aHex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const deHex = (s: string) => new Uint8Array((s.match(/../g) ?? []).map((h) => parseInt(h, 16)));

/** Token `vence.firma`. `vence` en segundos epoch. */
export async function crearToken(secret: string, ahora = Date.now()): Promise<string> {
  const vence = String(Math.floor(ahora / 1000) + DURACION_SEG);
  const firma = await crypto.subtle.sign('HMAC', await clave(secret), enc.encode(vence));
  return `${vence}.${aHex(firma)}`;
}

export async function tokenValido(secret: string, token: string | undefined, ahora = Date.now()): Promise<boolean> {
  if (!token) return false;
  const [vence, firma] = token.split('.');
  if (!vence || !firma || !/^\d+$/.test(vence) || !/^[0-9a-f]{64}$/.test(firma)) return false;
  if (Number(vence) * 1000 < ahora) return false;
  // `verify` compara en tiempo constante.
  return crypto.subtle.verify('HMAC', await clave(secret), deHex(firma), enc.encode(vence));
}

/** Compara la contraseña sin filtrar por tiempo cuántos caracteres coinciden:
 *  `verify` recalcula la firma de la esperada y la compara en tiempo constante. */
export async function contraseniaCorrecta(esperada: string, dada: string): Promise<boolean> {
  const k = await clave('comparacion-de-contrasenia');
  const firmaDada = await crypto.subtle.sign('HMAC', k, enc.encode(dada));
  return crypto.subtle.verify('HMAC', k, firmaDada, enc.encode(esperada));
}

// Freno: 5 fallos por IP en 15 minutos, y 30 fallos en total por hora (por si
// prueban desde muchas IP). Pasado eso, el ingreso queda cerrado hasta que baje.
export const MAX_POR_IP = 5;
export const MAX_GLOBAL = 30;

export async function demasiadosIntentos(db: D1Database, ip: string): Promise<boolean> {
  const fila = await db
    .prepare(
      `SELECT
         sum(ip = ?1 AND cuando > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-15 minutes')) AS por_ip,
         count(*) AS total
       FROM ingresos_fallidos
       WHERE cuando > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hour')`,
    )
    .bind(ip)
    .first<{ por_ip: number | null; total: number }>();
  return (fila?.por_ip ?? 0) >= MAX_POR_IP || (fila?.total ?? 0) >= MAX_GLOBAL;
}

export async function registrarFallo(db: D1Database, ip: string) {
  await db.batch([
    db.prepare('INSERT INTO ingresos_fallidos (ip) VALUES (?)').bind(ip),
    db.prepare(`DELETE FROM ingresos_fallidos WHERE cuando < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day')`),
  ]);
}
