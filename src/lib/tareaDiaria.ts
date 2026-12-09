// Tarea diaria (cron de wrangler.jsonc, lunes a viernes 9:00 de Buenos Aires):
// 1. borra los archivos que pasaron el plazo de guardado;
// 2. manda a administracion@ un resumen de lo pendiente, solo si hay algo.
import { auditar, nombreTramite, numeroConsulta } from './consultas';
import { RETENCION_MESES, SITIO } from './archivos';
import { DEMORA_HORAS, horasHabiles } from './horario';
import { avisarALaEscribania } from './notificar';

export async function borrarVencidos(db: D1Database, bucket: R2Bucket): Promise<number> {
  const { results } = await db
    .prepare(`SELECT id, consulta_id, r2_clave FROM archivos WHERE borrado IS NULL AND subido < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', ?) LIMIT 500`)
    .bind(`-${RETENCION_MESES} months`)
    .all<{ id: string; consulta_id: string; r2_clave: string }>();
  if (results.length === 0) return 0;
  await bucket.delete(results.map((a) => a.r2_clave)); // R2 borra hasta 1000 claves por llamada
  await db.batch(
    results.map((a) => db.prepare("UPDATE archivos SET borrado = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?").bind(a.id)),
  );
  await auditar(db, 'sistema', 'archivos_vencidos_borrados', undefined, { cantidad: results.length, meses: RETENCION_MESES });
  return results.length;
}

export async function resumenDiario(db: D1Database, mail: SendEmail, ahora = new Date()): Promise<boolean> {
  // Desde el resumen anterior: el lunes abarca el fin de semana.
  const lunes = new Date(ahora.getTime() - 3 * 3600_000).getUTCDay() === 1;
  const desde = `-${lunes ? 3 : 1} days`;

  const [nuevas, esperando, conArchivos] = await Promise.all([
    db
      .prepare(`SELECT numero, creada, nombre, tramite FROM consultas WHERE estado = 'nueva' ORDER BY creada`)
      .all<{ numero: number | null; creada: string; nombre: string; tramite: string | null }>(),
    db.prepare(`SELECT count(*) AS n FROM consultas WHERE estado = 'esperando_documentacion'`).first<{ n: number }>(),
    db
      .prepare(
        `SELECT c.numero, c.nombre, count(*) AS n FROM archivos a JOIN consultas c ON c.id = a.consulta_id
         WHERE a.subido > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', ?) GROUP BY c.id ORDER BY max(a.subido)`,
      )
      .bind(desde)
      .all<{ numero: number | null; nombre: string; n: number }>(),
  ]);

  const demoradas = nuevas.results.filter((c) => horasHabiles(new Date(c.creada), ahora) >= DEMORA_HORAS);
  if (nuevas.results.length === 0 && conArchivos.results.length === 0) return false;

  const linea = (c: { numero: number | null; nombre: string; tramite?: string | null }) =>
    `- Nº ${numeroConsulta(c.numero)} · ${c.nombre}${c.tramite !== undefined ? ` · ${nombreTramite(c.tramite)}` : ''}`;
  const texto = [
    'Resumen de la mesa de entradas de la web.',
    '',
    `Consultas nuevas sin atender: ${nuevas.results.length}${demoradas.length ? ` (${demoradas.length} con más de un día hábil)` : ''}`,
    ...nuevas.results.map((c) => `${linea(c)}${demoradas.includes(c) ? ' · DEMORADA' : ''}`),
    '',
    ...(conArchivos.results.length
      ? ['Mandaron documentación:', ...conArchivos.results.map((c) => `${linea(c)} · ${c.n === 1 ? '1 archivo' : `${c.n} archivos`}`), '']
      : []),
    `Esperando documentación: ${esperando?.n ?? 0}`,
    '',
    `Panel: ${SITIO}/admin/`,
  ].join('\n');

  const asunto = demoradas.length
    ? `Mesa de entradas: ${demoradas.length} ${demoradas.length === 1 ? 'consulta demorada' : 'consultas demoradas'}`
    : `Mesa de entradas: ${nuevas.results.length} sin atender`;
  await avisarALaEscribania(mail, asunto, texto);
  return true;
}
