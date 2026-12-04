// Vocabulario compartido del seguimiento de consultas: lo usan el chat, la API
// pública y el panel. Los trámites salen de data/tramites.ts (fuente única).
import { tramites } from '../data/tramites';

export const TRAMITES = [...tramites.map((t) => t.slug), 'otro'] as const;
export type Tramite = (typeof TRAMITES)[number];

export const esTramite = (v: unknown): v is Tramite => typeof v === 'string' && (TRAMITES as readonly string[]).includes(v);

export function nombreTramite(slug: string | null | undefined): string {
  if (!slug) return 'Sin clasificar';
  if (slug === 'otro') return 'Otro';
  return tramites.find((t) => t.slug === slug)?.nombre ?? slug;
}

/** 42 -> "0042". Las consultas anteriores al número (2026-12-04) no tienen. */
export const numeroConsulta = (n: number | null | undefined) => (n ? String(n).padStart(4, '0') : '—');

export const ESTADOS = {
  nueva: 'Nueva',
  en_curso: 'En curso',
  esperando_documentacion: 'Esperando documentación',
  cerrada: 'Cerrada',
} as const;
export type Estado = keyof typeof ESTADOS;
export const esEstado = (v: unknown): v is Estado => typeof v === 'string' && v in ESTADOS;

export const URGENCIAS = { baja: 'Baja', normal: 'Normal', alta: 'Alta' } as const;
export type Urgencia = keyof typeof URGENCIAS;
export const esUrgencia = (v: unknown): v is Urgencia => typeof v === 'string' && v in URGENCIAS;

export interface LineaTranscript {
  rol: 'persona' | 'asistente';
  texto: string;
}

export async function auditar(db: D1Database, actor: string, accion: string, ref?: string, detalle?: unknown) {
  await db
    .prepare('INSERT INTO auditoria (actor, accion, ref, detalle) VALUES (?, ?, ?, ?)')
    .bind(actor, accion, ref ?? null, detalle === undefined ? null : JSON.stringify(detalle))
    .run();
}

/** "2026-12-04T13:05:00Z" -> "04/12 10:05" en hora de Buenos Aires. */
export function fechaCorta(iso: string): string {
  return new Date(iso).toLocaleString('es-AR', {
    timeZone: 'America/Argentina/Buenos_Aires',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}
