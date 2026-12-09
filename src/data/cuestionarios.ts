// Cuestionarios por trámite: el paso intermedio entre registrar la consulta y
// mandar documentación (pedido de la escribanía, 2026-12-09).
//
// Lo usan tres lugares, todos desde acá:
//   - la tarjeta "Registrar consulta" del chat (CuestionarioConsulta.tsx): las preguntas
//     van ANTES del nombre y el contacto, y se envían juntas (pedido de la escribanía);
//   - la página del enlace personal (/consulta/<clave>/), si no se completó en el chat;
//   - el endpoint /api/consulta/<clave>/cuestionario, que valida con lib/cuestionario.ts.
//
// Las preguntas las escribe la escribanía. Las respuestas van directo a D1 y
// NUNCA pasan por el modelo (pueden traer datos sensibles).
//
// `borrador: true` = preguntas de prueba: se ven en `pnpm dev` pero NO en
// producción. Sacarlo recién cuando el texto sea el de la escribanía.

export type TipoPregunta = 'si_no' | 'opcion' | 'texto';

export interface Pregunta {
  /** Identificador estable (no cambiarlo una vez publicado: queda guardado con la respuesta). */
  id: string;
  texto: string;
  /** Aclaración chica debajo de la pregunta. */
  ayuda?: string;
  tipo: TipoPregunta;
  /** Solo para `opcion`. */
  opciones?: string[];
  obligatoria?: boolean;
  /** Se muestra solo si otra pregunta tiene esa respuesta (o una de esas). Ej.: { pregunta: 'rol', es: ['Compro'] }. */
  si?: { pregunta: string; es: string[] };
}

export interface Cuestionario {
  /** Slug de data/tramites.ts. */
  tramite: string;
  intro: string;
  preguntas: Pregunta[];
  borrador?: boolean;
}

export const SI_NO = ['Sí', 'No'] as const;

/** Respuestas posibles de una pregunta cerrada (las de `si_no` son fijas). */
export const opcionesDe = (p: Pregunta): readonly string[] => (p.tipo === 'si_no' ? SI_NO : (p.opciones ?? []));

export const cuestionarios: Cuestionario[] = [
  {
    // Preguntas de la escribanía (2026-12-09). La de única propiedad es para la
    // exención del impuesto de sellos y va solo si el inmueble está fuera de CABA.
    tramite: 'escritura-compraventa',
    intro: 'Tres datos para que la escribana pueda orientarte desde la primera charla.',
    preguntas: [
      {
        id: 'precio',
        texto: '¿Cuál es el precio de venta?',
        ayuda: 'Aproximado está bien. Indicá si es en pesos o en dólares.',
        tipo: 'texto',
        obligatoria: true,
      },
      {
        id: 'jurisdiccion',
        texto: '¿Dónde está el inmueble?',
        tipo: 'opcion',
        opciones: ['Ciudad de Buenos Aires', 'Provincia de Buenos Aires', 'Otra provincia'],
        obligatoria: true,
      },
      {
        id: 'unica_propiedad',
        texto: '¿Va a ser la única propiedad del comprador?',
        ayuda: 'Se usa para ver si corresponde la exención del impuesto de sellos.',
        tipo: 'si_no',
        obligatoria: true,
        si: { pregunta: 'jurisdiccion', es: ['Provincia de Buenos Aires', 'Otra provincia'] },
      },
    ],
  },
  {
    // Pedido de la escribanía (2026-12-09): en actas, saber de qué tipo es.
    tramite: 'actas-notariales',
    intro: 'Para orientarte mejor, contanos qué tipo de acta necesitás.',
    preguntas: [
      {
        id: 'tipo_acta',
        texto: '¿Qué tipo de acta necesitás?',
        tipo: 'opcion',
        opciones: ['Acta de constatación', 'Acta de manifestación', 'Acta de notificación o intimación', 'Otra o no lo sé'],
        obligatoria: true,
      },
    ],
  },
];

const porTramite = new Map(cuestionarios.map((c) => [c.tramite, c]));

/** El cuestionario del trámite, o null si no tiene (o si es borrador y estamos en producción). */
export function cuestionarioDe(tramite: string | null | undefined): Cuestionario | null {
  const c = tramite ? porTramite.get(tramite) : undefined;
  if (!c) return null;
  if (c.borrador && import.meta.env.PROD) return null;
  return c;
}

// Chequeos de armado: fallan en el build, nunca en la página.
for (const c of cuestionarios) {
  const ids = new Set<string>();
  for (const p of c.preguntas) {
    if (ids.has(p.id)) throw new Error(`cuestionarios.ts: "${c.tramite}" repite la pregunta "${p.id}"`);
    if (p.tipo === 'opcion' && !(p.opciones && p.opciones.length >= 2)) {
      throw new Error(`cuestionarios.ts: "${c.tramite}.${p.id}" es de opciones pero tiene menos de dos`);
    }
    if (p.si) {
      const base = c.preguntas.find((q) => q.id === p.si!.pregunta);
      if (!base || !ids.has(base.id)) throw new Error(`cuestionarios.ts: "${c.tramite}.${p.id}" depende de "${p.si.pregunta}", que no está antes`);
      for (const v of p.si.es) {
        if (!opcionesDe(base).includes(v)) throw new Error(`cuestionarios.ts: "${c.tramite}.${p.id}" espera "${v}", que no es una opción de "${base.id}"`);
      }
    }
    ids.add(p.id);
  }
}
