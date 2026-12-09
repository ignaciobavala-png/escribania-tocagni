// Documentación adjunta a una consulta (fase 2 del asistente secretaria).
// La persona sube desde /consulta/<clave>/; la escribanía descarga desde el panel.

/** Tope por archivo y por consulta (docs/asistente-secretaria/PLAN.md). */
export const MAX_BYTES = 10 * 1024 * 1024;
export const MAX_POR_CONSULTA = 5;

/** Meses que se guardan los archivos antes del borrado automático.
 *  PROVISORIO: el plazo lo define Inés. Al cambiarlo, actualizar /privacidad. */
export const RETENCION_MESES = 6;

export const TIPOS = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
} as const;
export type Tipo = keyof typeof TIPOS;

/** Tipo real según los primeros bytes. El `type` que manda el navegador lo
 *  decide la extensión y no se puede creer: un .exe renombrado a .pdf pasa. */
export function tipoReal(b: Uint8Array): Tipo | null {
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return 'application/pdf'; // %PDF
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  return null;
}

/** Nombre para mostrar y para el Content-Disposition: sin rutas ni caracteres de control. */
export function nombreSeguro(nombre: string): string {
  const base = nombre.split(/[\\/]/).pop() ?? '';
  return base.replace(/[\u0000-\u001f\u007f"]/g, '').trim().slice(0, 120) || 'archivo';
}

export function tamanoLegible(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(/\.0$/, '').replace('.', ',')} MB`;
}

/** Clave del enlace de una consulta: 24 bytes al azar en base64url (32 caracteres). */
export function nuevaClave(): string {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export const esClave = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{32}$/.test(v);

export const SITIO = 'https://escribaniatocagni.com';

/** Enlace público de la consulta. `origen` es el del pedido (local o workers.dev
 *  cuando se prueba); sin pedido, como en la tarea diaria, va al dominio. */
export const enlaceConsulta = (clave: string, origen = SITIO) => new URL(`/consulta/${clave}/`, origen).href;
