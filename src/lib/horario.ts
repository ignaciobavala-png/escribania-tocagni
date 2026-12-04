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
