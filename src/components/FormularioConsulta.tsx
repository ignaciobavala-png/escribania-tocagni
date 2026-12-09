import { useState } from 'react';
import { cuestionarioDe } from '../data/cuestionarios';
import CuestionarioConsulta, { cuestionarioRespondido } from './CuestionarioConsulta';

export interface DatosConsulta {
  tramite?: string;
  urgencia?: 'baja' | 'normal' | 'alta';
  resumen?: string;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

interface Constancia {
  numero: string;
  creada: string;
  tramite: string | null;
  /** Enlace personal para mandar documentación y ver el estado (/consulta/<clave>/). */
  enlace: string | null;
  /** Si la constancia también salió por mail (dejó un mail como contacto). */
  porMail: boolean;
}

// La constancia se guarda en la pestaña con el id de la conversación: si la
// persona recarga o cambia de página, ve su constancia y no el formulario otra
// vez (evita registrar la misma consulta dos veces).
const claveConstancia = (conversacionId: string) => `tocagni-chat-constancia-${conversacionId}`;
function leerConstancia(conversacionId: string): Constancia | null {
  try {
    const v = sessionStorage.getItem(claveConstancia(conversacionId));
    return v ? (JSON.parse(v) as Constancia) : null;
  } catch {
    return null;
  }
}

const etiqueta = 'text-[0.65rem] tracking-[0.3em] uppercase font-medium';
const campo =
  'mt-1 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5 text-base text-neutral-700 focus:outline-none focus:border-accent';

// Formulario que la mesa de entradas ofrece dentro de la conversación. Los datos
// personales se piden ACÁ y viajan directo a /api/consulta: el modelo nunca los ve.
// Al enviar, muestra una constancia con número, como en una mesa de entradas real.
export default function FormularioConsulta({ datos, conversacionId }: { datos: DatosConsulta; conversacionId: string }) {
  const [nombre, setNombre] = useState('');
  const [contacto, setContacto] = useState('');
  const [acepta, setAcepta] = useState(false);
  const [web, setWeb] = useState(''); // campo trampa anti-bots
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [constancia, setConstancia] = useState<Constancia | null>(() => leerConstancia(conversacionId));
  // Paso intermedio (data/cuestionarios.ts): si el trámite tiene cuestionario, se
  // responde acá antes de ofrecer mandar documentación. La clave sale del enlace.
  const cuestionario = cuestionarioDe(datos.tramite);
  const clave = constancia?.enlace?.match(/\/consulta\/([^/]+)\//)?.[1] ?? null;
  const [respondido, setRespondido] = useState(() => (clave ? cuestionarioRespondido(clave) : false));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setError('');
    try {
      const res = await fetch('/api/consulta', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...datos, nombre, contacto, acepta, web, conversacionId }),
      });
      const r = (await res.json().catch(() => ({}))) as Partial<Constancia> & { error?: string };
      if (!res.ok) throw new Error(r.error);
      // Conversión en GA4: qué páginas y búsquedas traen consultas. gtag solo existe
      // en producción (Layout.astro), por eso el chequeo.
      window.gtag?.('event', 'consulta_registrada', { tramite: datos.tramite ?? 'otro' });
      const nueva: Constancia = {
        numero: r.numero ?? '',
        creada: r.creada ?? new Date().toISOString(),
        tramite: r.tramite ?? null,
        enlace: r.enlace ?? null,
        porMail: r.porMail === true,
      };
      try {
        sessionStorage.setItem(claveConstancia(conversacionId), JSON.stringify(nueva));
      } catch {}
      setConstancia(nueva);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : 'No pudimos enviarlo. Probá de nuevo o escribinos por WhatsApp.');
      setEnviando(false);
    }
  }

  if (constancia) {
    const cuando = new Date(constancia.creada).toLocaleString('es-AR', {
      timeZone: 'America/Argentina/Buenos_Aires',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return (
      <div role="status" className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-[0_10px_30px_-18px_rgb(26_41_64/0.4)]">
        <p className={`${etiqueta} text-neutral-400`}>Constancia</p>
        {constancia.numero && <p className="font-serif text-3xl text-primary mt-1">Consulta Nº {constancia.numero}</p>}
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-base">
          <dt className="text-neutral-400">Registrada</dt>
          <dd className="text-neutral-700">{cuando} hs</dd>
          {constancia.tramite && (
            <>
              <dt className="text-neutral-400">Trámite</dt>
              <dd className="text-neutral-700">{constancia.tramite}</dd>
            </>
          )}
        </dl>
        <p className="mt-4 pt-4 border-t border-neutral-200 text-base text-neutral-600 leading-relaxed">
          La escribanía se va a comunicar con vos por el medio que dejaste, de lunes a viernes de 10 a 18 hs.
          {constancia.numero && <> Si nos escribís, mencioná el número de consulta.</>}
        </p>
        {constancia.enlace && cuestionario && clave && !respondido ? (
          <>
            <CuestionarioConsulta cuestionario={cuestionario} clave={clave} onListo={() => setRespondido(true)} />
            <p className="mt-3 text-sm text-neutral-500 leading-relaxed">
              ¿Preferís hacerlo después? Lo tenés en tu{' '}
              <a href={constancia.enlace} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-primary">
                enlace personal
              </a>
              {constancia.porMail ? ', que también te mandamos por mail.' : '.'}
            </p>
          </>
        ) : constancia.enlace && (
          <div className="mt-4 pt-4 border-t border-neutral-200">
            {cuestionario && respondido && (
              <p role="status" className="mb-3 text-base text-neutral-600">Gracias, recibimos tus respuestas.</p>
            )}
            <a
              href={constancia.enlace}
              target="_blank"
              rel="noopener"
              className="block w-full text-center rounded-full border border-primary/30 text-primary hover:bg-primary hover:text-white py-2.5 text-sm tracking-[0.2em] uppercase transition-colors"
            >
              Mandar documentación
            </a>
            <p className="mt-2 text-sm text-neutral-500 leading-relaxed">
              Desde ese enlace también podés ver cómo va tu consulta.{' '}
              {constancia.porMail ? 'Te lo mandamos por mail.' : 'Guardalo: es personal.'}
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="relative bg-white border border-neutral-200 rounded-2xl p-5 space-y-4 shadow-[0_10px_30px_-18px_rgb(26_41_64/0.4)]">
      <div>
        <p className={`${etiqueta} text-neutral-400`}>Registrar consulta</p>
        <p className="mt-1 text-base text-neutral-600">Dejanos tus datos y la escribanía te contacta.</p>
      </div>
      <label className="block">
        <span className={`${etiqueta} text-neutral-500`}>Nombre</span>
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} required maxLength={120} autoComplete="name" className={campo} />
      </label>
      <label className="block">
        <span className={`${etiqueta} text-neutral-500`}>WhatsApp o mail</span>
        <input
          value={contacto}
          onChange={(e) => setContacto(e.target.value)}
          required
          maxLength={120}
          autoComplete="email"
          autoCapitalize="off"
          className={campo}
        />
      </label>
      {/* Campo trampa: fuera de pantalla y del orden de tabulación; un humano no lo completa. */}
      <input
        value={web}
        onChange={(e) => setWeb(e.target.value)}
        name="web"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      <label className="flex items-start gap-2.5 text-sm text-neutral-500 leading-relaxed">
        <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-1 accent-primary" />
        <span>
          Acepto que la escribanía guarde estos datos y la conversación para responder mi consulta.{' '}
          <a href="/privacidad/" target="_blank" className="underline underline-offset-2 hover:text-primary">
            Privacidad
          </a>
        </span>
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando || !nombre.trim() || !contacto.trim() || !acepta}
        className="w-full rounded-full bg-primary hover:bg-primary-light disabled:opacity-40 text-white py-3 text-sm tracking-[0.2em] uppercase transition-colors"
      >
        {enviando ? 'Registrando…' : 'Registrar consulta'}
      </button>
    </form>
  );
}
