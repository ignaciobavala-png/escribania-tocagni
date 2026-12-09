// Validación de las respuestas de un cuestionario (data/cuestionarios.ts).
// La usa el endpoint; la tarjeta del chat usa `aplica` para mostrar u ocultar
// las preguntas que dependen de otra. El servidor nunca confía en el cliente:
// descarta lo que no aplica y rechaza opciones que no existen.

import { opcionesDe, type Cuestionario, type Pregunta } from '../data/cuestionarios';

export const MAX_TEXTO = 500;

/** Lo que se guarda en consultas.cuestionario: lleva el texto de la pregunta para que el panel lo lea aunque después cambie. */
export interface Respuesta {
  id: string;
  pregunta: string;
  respuesta: string;
}

/** Si la pregunta corresponde según lo que ya se respondió. */
export function aplica(p: Pregunta, valores: Record<string, string>): boolean {
  return !p.si || p.si.es.includes(valores[p.si.pregunta] ?? '');
}

export function validar(
  c: Cuestionario,
  entrada: Record<string, unknown>,
): { ok: true; respuestas: Respuesta[] } | { ok: false; error: string } {
  const valores: Record<string, string> = {};
  const respuestas: Respuesta[] = [];
  for (const p of c.preguntas) {
    if (!aplica(p, valores)) continue;
    const crudo = entrada[p.id];
    const v = typeof crudo === 'string' ? crudo.trim().slice(0, MAX_TEXTO) : '';
    if (!v) {
      if (p.obligatoria) return { ok: false, error: `Falta responder: ${p.texto}` };
      continue;
    }
    if (p.tipo !== 'texto' && !opcionesDe(p).includes(v)) return { ok: false, error: `Respuesta no válida en: ${p.texto}` };
    valores[p.id] = v;
    respuestas.push({ id: p.id, pregunta: p.texto, respuesta: v });
  }
  return { ok: true, respuestas };
}

/** Las respuestas guardadas, o [] si no hay o el JSON está roto. */
export function leerRespuestas(json: string | null): Respuesta[] {
  if (!json) return [];
  try {
    const r = JSON.parse(json);
    return Array.isArray(r) ? (r as Respuesta[]) : [];
  } catch {
    return [];
  }
}
