// Aviso a la escribanía por mail. Sale de Cloudflare Email Sending, desde una
// dirección del dominio del sitio, y llega a la casilla de contacto del sitio.
// Decidido el 2026-12-04: administracion@ (data/contacto.ts). Desde el
// 2026-12-09 también a la casilla de Gmail de la escribanía, pedido de Ines.
import { email as emailEscribania } from '../data/contacto';

/** Casillas que reciben los avisos (consultas, documentación, resumen diario). */
const DESTINOS = [emailEscribania, 'escribaniatocagni@gmail.com'];

const REMITENTE = { email: 'avisos@escribaniatocagni.com', name: 'Escribanía Tocagni' };

// Los saltos de línea en el asunto son la puerta a la inyección de cabeceras.
const unaLinea = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 200);

export async function avisarALaEscribania(mail: SendEmail, asunto: string, texto: string) {
  await mail.send({ to: DESTINOS, from: REMITENTE, subject: unaLinea(asunto), text: texto });
}

/** Mail a quien hizo la consulta (constancia con su enlace). Responde a la casilla
 *  de la escribanía, no a avisos@, para que una respuesta no se pierda. */
export async function escribirALaPersona(mail: SendEmail, para: string, asunto: string, texto: string) {
  await mail.send({ to: para, from: REMITENTE, replyTo: emailEscribania, subject: unaLinea(asunto), text: texto });
}
