import { opcionesDe, type Cuestionario } from '../data/cuestionarios';
import { aplica, MAX_TEXTO } from '../lib/cuestionario';

// Preguntas del trámite dentro de la tarjeta "Registrar consulta" del chat:
// van ANTES del nombre y el contacto, y se mandan juntas en un solo envío
// (pedido de la escribanía, 2026-12-09). Componente controlado: el estado vive
// en FormularioConsulta. Las respuestas van directo a /api/consulta: el modelo
// no las ve.

const etiqueta = 'text-[0.65rem] tracking-[0.3em] uppercase font-medium';

/** Las preguntas que corresponden según lo respondido (las dependientes aparecen y desaparecen). */
export const preguntasVisibles = (c: Cuestionario, valores: Record<string, string>) => c.preguntas.filter((p) => aplica(p, valores));

export const cuestionarioCompleto = (c: Cuestionario, valores: Record<string, string>) =>
  preguntasVisibles(c, valores).every((p) => !p.obligatoria || (valores[p.id] ?? '').trim());

export default function CamposCuestionario({
  cuestionario,
  valores,
  onCambio,
}: {
  cuestionario: Cuestionario;
  valores: Record<string, string>;
  onCambio: (id: string, valor: string) => void;
}) {
  return (
    <div className="space-y-5">
      <p className="text-base text-neutral-600 leading-relaxed">{cuestionario.intro}</p>
      {preguntasVisibles(cuestionario, valores).map((p) => (
        <fieldset key={p.id}>
          <legend className={`${etiqueta} text-neutral-500`}>
            {p.texto}
            {!p.obligatoria && <span className="normal-case tracking-normal text-neutral-400"> (opcional)</span>}
          </legend>
          {p.ayuda && <p className="mt-1 text-sm text-neutral-500">{p.ayuda}</p>}
          {p.tipo === 'texto' ? (
            <input
              value={valores[p.id] ?? ''}
              onChange={(e) => onCambio(p.id, e.target.value)}
              maxLength={MAX_TEXTO}
              className="mt-1 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-base text-neutral-700 focus:outline-none focus:border-accent"
            />
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {opcionesDe(p).map((o) => {
                const elegida = valores[p.id] === o;
                return (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={elegida}
                    onClick={() => onCambio(p.id, o)}
                    className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                      elegida ? 'bg-primary border-primary text-white' : 'border-neutral-300 text-neutral-600 hover:border-primary'
                    }`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          )}
        </fieldset>
      ))}
    </div>
  );
}
