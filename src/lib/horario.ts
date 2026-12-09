// ¿Está abierta la escribanía ahora? Lunes a viernes de 10 a 18, hora de
// Buenos Aires (data/agente.ts > HORARIO). No contempla feriados: en un feriado
// dice "abierto" aunque no lo esté, por eso el texto promete "en horario hábil".
export function estadoAtencion(ahora = new Date()): { abierto: boolean; texto: string } {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires',
    weekday: 'short',
    hour: 'numeric',
    hour12: false,
  }).formatToParts(ahora);
  const dia = partes.find((p) => p.type === 'weekday')?.value ?? '';
  const hora = Number(partes.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const habil = !['Sat', 'Sun'].includes(dia);

  if (habil && hora >= 10 && hora < 18) return { abierto: true, texto: 'Abierto ahora · respondemos hoy' };
  if (habil && hora < 10) return { abierto: false, texto: 'Abrimos hoy a las 10 · te respondemos en el día' };
  const proximo = dia === 'Fri' && hora >= 18 ? 'el lunes' : ['Sat', 'Sun'].includes(dia) ? 'el lunes' : 'mañana';
  return { abierto: false, texto: `Fuera de horario · te contactamos ${proximo} desde las 10` };
}

// Buenos Aires no tiene horario de verano: UTC-3 fijo todo el año.
const BA_MS = -3 * 60 * 60 * 1000;

/** Horas de días hábiles (lunes a viernes, día completo) entre `desde` y `hasta`.
 *  No contempla feriados. Sirve para marcar consultas demoradas: una consulta
 *  del viernes a la tarde no está "demorada" el lunes a la mañana. */
export function horasHabiles(desde: Date, hasta = new Date()): number {
  let horas = 0;
  // Tope de 60 días para no recorrer años con una consulta vieja.
  const inicio = Math.max(desde.getTime(), hasta.getTime() - 60 * 24 * 3600_000);
  for (let t = inicio; t + 3600_000 <= hasta.getTime(); t += 3600_000) {
    const dia = new Date(t + BA_MS).getUTCDay();
    if (dia !== 0 && dia !== 6) horas++;
  }
  return horas;
}

/** Una consulta "Nueva" sin atender pasado un día hábil. */
export const DEMORA_HORAS = 24;
export const estaDemorada = (estado: string, creada: string, ahora = new Date()) =>
  estado === 'nueva' && horasHabiles(new Date(creada), ahora) >= DEMORA_HORAS;
