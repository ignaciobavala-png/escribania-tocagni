import { useState } from 'react';
import { opcionesDe, type Cuestionario } from '../data/cuestionarios';
import { aplica, MAX_TEXTO } from '../lib/cuestionario';

// Cuestionario del trámite dentro del chat, justo después de la constancia: el
// paso intermedio entre "registré la consulta" y "mandá documentación".
// Las respuestas van directo a /api/consulta/<clave>/cuestionario: el modelo no
// las ve. Si la persona lo saltea, lo tiene igual en su enlace personal.

const etiqueta = 'text-[0.65rem] tracking-[0.3em] uppercase font-medium';
const guardado = (clave: string) => `tocagni-chat-cuestionario-${clave}`;

export function cuestionarioRespondido(clave: string): boolean {
  try {
    return sessionStorage.getItem(guardado(clave)) === '1';
  } catch {
    return false;
  }
}

export default function CuestionarioConsulta({
  cuestionario,
  clave,
  onListo,
}: {
  cuestionario: Cuestionario;
  clave: string;
  onListo: () => void;
}) {
  const [valores, setValores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  const visibles = cuestionario.preguntas.filter((p) => aplica(p, valores));
  const completo = visibles.every((p) => !p.obligatoria || (valores[p.id] ?? '').trim());
  const poner = (id: string, v: string) => setValores((prev) => ({ ...prev, [id]: v }));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setError('');
    // Solo lo que aplica: si cambió "Compro" por "Vendo", la respuesta de crédito no viaja.
    const respuestas = Object.fromEntries(visibles.map((p) => [p.id, valores[p.id] ?? '']));
    try {
      const res = await fetch(`/api/consulta/${clave}/cuestionario`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ respuestas }),
      });
      const r = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(r.error);
      try {
        sessionStorage.setItem(guardado(clave), '1');
      } catch {}
      onListo();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'No pudimos guardar las respuestas. Probá de nuevo.');
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="mt-4 pt-4 border-t border-neutral-200 space-y-5">
      <div>
        <p className={`${etiqueta} text-neutral-400`}>Sobre tu trámite</p>
        <p className="mt-1 text-base text-neutral-600 leading-relaxed">{cuestionario.intro}</p>
      </div>
      {visibles.map((p) => (
        <fieldset key={p.id}>
          <legend className="text-base text-neutral-800">
            {p.texto}
            {!p.obligatoria && <span className="text-neutral-400"> (opcional)</span>}
          </legend>
          {p.ayuda && <p className="text-sm text-neutral-500">{p.ayuda}</p>}
          {p.tipo === 'texto' ? (
            <textarea
              value={valores[p.id] ?? ''}
              onChange={(e) => poner(p.id, e.target.value)}
              rows={2}
              maxLength={MAX_TEXTO}
              className="mt-2 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-base text-neutral-700 focus:outline-none focus:border-accent"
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
                    onClick={() => poner(p.id, o)}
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
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando || !completo}
        className="w-full rounded-full bg-primary hover:bg-primary-light disabled:opacity-40 text-white py-3 text-sm tracking-[0.2em] uppercase transition-colors"
      >
        {enviando ? 'Enviando…' : 'Enviar respuestas'}
      </button>
    </form>
  );
}
