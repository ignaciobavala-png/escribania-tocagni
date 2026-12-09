import { useEffect, useRef, useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { whatsappUrl } from '../data/contacto';
import { estadoAtencion } from '../lib/horario';
import FormularioConsulta, { type DatosConsulta } from './FormularioConsulta';
import TextoAsistente from './TextoAsistente';

// "Mesa de entradas" (2026-12-04): el asistente deja de presentarse como un
// chatbot y se presenta como la recepción de la escribanía, que registra la
// consulta, le pone número y la pasa a la escribana. Mismo lenguaje que el
// sitio: ángulos rectos, regla bronce, versalitas y números de sección.

// Id de la conversación: uno por pestaña, para que el panel la registre como
// una sola aunque se recargue la página. Sin storage, uno por carga.
const CONVERSACION_KEY = 'tocagni-chat-conversacion';
function idConversacion(): string {
  try {
    const guardado = sessionStorage.getItem(CONVERSACION_KEY);
    if (guardado) return guardado;
    const nuevo = crypto.randomUUID();
    sessionStorage.setItem(CONVERSACION_KEY, nuevo);
    return nuevo;
  } catch {
    return crypto.randomUUID();
  }
}

// La conversación se guarda en la pestaña (sessionStorage): sobrevive a una
// recarga y al paso de la home a una página de trámite, y se va al cerrar la
// pestaña. Así el asistente "acompaña" por el sitio en vez de empezar de cero.
const MENSAJES_KEY = 'tocagni-chat-mensajes';
const MAX_GUARDADOS = 30;
function leerMensajes(): UIMessage[] {
  try {
    const v = sessionStorage.getItem(MENSAJES_KEY);
    const m = v ? JSON.parse(v) : [];
    return Array.isArray(m) ? m : [];
  } catch {
    return [];
  }
}
function guardarMensajes(m: UIMessage[]) {
  try {
    if (m.length) sessionStorage.setItem(MENSAJES_KEY, JSON.stringify(m.slice(-MAX_GUARDADOS)));
    else sessionStorage.removeItem(MENSAJES_KEY);
  } catch {}
}
/** "Nueva consulta": otra conversación para el panel, sin historial. */
function nuevaConversacion() {
  try {
    sessionStorage.setItem(CONVERSACION_KEY, crypto.randomUUID());
    sessionStorage.removeItem(MENSAJES_KEY);
  } catch {}
}

// Un solo transporte para toda la vida del widget. El cuerpo suma el id de la
// conversación y la página desde donde se escribe (para medir en el panel).
const transport = new DefaultChatTransport({
  api: '/api/chat',
  body: () => ({ conversacionId: idConversacion(), pagina: location.pathname }),
});

// "Poderes" -> "poderes", pero "Apostilla de La Haya" conserva La Haya.
const enMinuscula = (s: string) => s[0].toLowerCase() + s.slice(1);

// Entradas del estado inicial: por intención, como en un mostrador. En una
// página de trámite, la primera es ese trámite.
function entradas(tramite?: string) {
  return [
    tramite
      ? { titulo: `Consultar sobre ${enMinuscula(tramite)}`, mensaje: `Quiero consultar sobre ${enMinuscula(tramite)}.` }
      : { titulo: 'Hacer un trámite', mensaje: 'Quiero hacer un trámite.' },
    { titulo: 'Pedir un presupuesto', mensaje: 'Quiero pedir un presupuesto.' },
    { titulo: 'Coordinar un turno', mensaje: 'Quiero coordinar un turno.' },
    { titulo: 'Ya tengo una consulta', mensaje: 'Ya tengo una consulta registrada.' },
    { titulo: 'Hacer una pregunta', mensaje: 'Tengo una duda.' },
  ];
}

// Saludo del asistente: lo primero que se lee al abrir. Dice que es automático
// (decisión del 2026-12-04: no hacerlo pasar por una persona).
function bienvenida(tramite?: string) {
  return tramite
    ? `Hola, soy el asistente automático de la mesa de entradas. Veo que estás leyendo sobre ${enMinuscula(tramite)}: preguntame lo que necesites o dejá tu consulta registrada para que la escribana la revise.`
    : 'Hola, soy el asistente automático de la mesa de entradas. Te oriento sobre trámites, requisitos y turnos y, si querés, dejo tu consulta registrada con número para que la escribana la revise.';
}

interface Props {
  /** Nombre del trámite si el widget está en su página (/tramites/<slug>/). */
  tramite?: string;
  /** Ruta -> nombre de las páginas del sitio, para el texto de los links (data/agente.ts). */
  paginas?: Record<string, string>;
}

export default function ChatWidget({ tramite, paginas }: Props) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  // Hay una conversación guardada de otra página: el lanzador dice "Continuar".
  const [hayHistorial, setHayHistorial] = useState(false);
  // Cambia con "Nueva consulta" para que el formulario lea la constancia correcta.
  const [conversacionId, setConversacionId] = useState('');
  // Se calcula al abrir: en el render del server no hay hora "de la persona".
  const [atencion, setAtencion] = useState<ReturnType<typeof estadoAtencion> | null>(null);

  const { messages, sendMessage, setMessages, regenerate, clearError, status, error } = useChat({ transport });
  const busy = status === 'submitted' || status === 'streaming';

  // Recupera la conversación guardada después de hidratar (en el server no hay sessionStorage).
  useEffect(() => {
    setAtencion(estadoAtencion());
    setConversacionId(idConversacion());
    const guardados = leerMensajes();
    if (guardados.length) {
      setMessages(guardados);
      setHayHistorial(true);
    }
  }, [setMessages]);

  // Se guarda al terminar cada respuesta, no en cada fragmento del stream.
  useEffect(() => {
    if (!busy && conversacionId) guardarMensajes(messages);
  }, [messages, busy, conversacionId]);

  // Mientras no llegó texto de la respuesta: puntos de "escribiendo".
  const ultimo = messages.at(-1);
  const escribiendo =
    status === 'submitted' ||
    (status === 'streaming' && (ultimo?.role !== 'assistant' || !ultimo.parts.some((p) => p.type === 'text' && p.text.trim())));

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setAtencion(estadoAtencion());
    inputRef.current?.focus();
    // Escape cierra; en el celular el panel ocupa la pantalla y se bloquea el scroll de fondo.
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    if (window.matchMedia('(max-width: 767px)').matches) document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  // La conversación queda pegada abajo mientras llega el stream.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && messages.length > 0) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  // El campo crece con el texto hasta unas 4 líneas.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input, open]);

  function enviar(texto: string) {
    const t = texto.trim();
    if (!t || busy) return;
    if (error) clearError();
    sendMessage({ text: t });
    setInput('');
  }

  function reiniciar() {
    nuevaConversacion();
    setConversacionId(idConversacion());
    setMessages([]);
    setHayHistorial(false);
    if (error) clearError();
    inputRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      enviar(input);
    }
  }

  const etiqueta = 'text-[0.65rem] tracking-[0.3em] uppercase font-medium';

  return (
    <>
      {open && (
        <>
          {/* Fondo: en escritorio oscurece apenas la página y cierra al tocarlo. */}
          <div className="hidden md:block fixed inset-0 z-40 bg-primary/20 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden="true" />

          <section
            role="dialog"
            aria-modal="true"
            aria-label="Mesa de entradas de Escribanía Tocagni"
            className="fixed z-50 inset-0 md:inset-auto md:top-4 md:right-4 md:bottom-4 md:w-[29rem] flex flex-col bg-neutral-50 md:rounded-3xl md:overflow-hidden md:border md:border-neutral-200 md:shadow-[0_30px_80px_-20px_rgb(26_41_64/0.55)] chat-panel-in"
          >
            <header className="shrink-0 bg-primary px-6 pt-6 pb-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="w-16 h-px bg-accent mb-4" />
                  <p className={`${etiqueta} text-white/40 mb-1.5`}>Escribanía Tocagni</p>
                  <h2 className="font-serif text-2xl text-white leading-tight">Mesa de entradas</h2>
                </div>
                <div className="flex items-center gap-1 -mr-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={reiniciar}
                    disabled={busy}
                    aria-label="Nueva consulta"
                    className="whitespace-nowrap rounded-full px-3 py-1.5 text-[0.7rem] tracking-[0.15em] uppercase text-white/55 hover:text-white hover:bg-white/10 disabled:opacity-40 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
                  >
                    Nueva<span className="hidden sm:inline"> consulta</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Cerrar"
                  className="flex-none p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
                </div>
              </div>
              {atencion && (
                <p className="mt-3 flex items-center gap-2 text-sm text-white/55">
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${atencion.abierto ? 'bg-[#4fae86]' : 'bg-accent'}`}
                    aria-hidden="true"
                  />
                  {atencion.texto}
                </p>
              )}
            </header>

            <div ref={scrollRef} aria-live="polite" className="flex-1 min-h-0 overflow-y-auto px-6 py-6 space-y-6">
              <div>
                <span className={`${etiqueta} text-accent-dark block mb-1.5`}>Mesa de entradas</span>
                <p className="border-l border-accent pl-4 text-base text-neutral-700 leading-relaxed">{bienvenida(tramite)}</p>
              </div>

              {messages.length === 0 ? (
                <div>
                  <p className={`${etiqueta} text-neutral-400 mb-3`}>¿Qué necesitás?</p>
                  <ol className="space-y-2">
                    {entradas(tramite).map((e, i) => (
                      <li key={e.titulo}>
                        <button
                          type="button"
                          onClick={() => enviar(e.mensaje)}
                          className="group w-full flex items-baseline gap-4 px-4 py-3.5 text-left bg-white border border-neutral-200 rounded-2xl hover:border-accent/60 hover:shadow-[0_6px_20px_-12px_rgb(26_41_64/0.35)] transition-all"
                        >
                          <span className="font-serif text-accent text-lg w-7 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                          <span className="flex-1 text-base text-primary">{e.titulo}</span>
                          <span className="text-accent opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all">→</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : (
                messages.map((m) => {
                  const esPersona = m.role === 'user';
                  const texto = m.parts.map((p) => (p.type === 'text' ? p.text : '')).join('').trim();
                  // El asistente pidió mostrar el formulario de datos (tool ofrecer_registro).
                  const formulario = m.parts.find((p) => p.type === 'tool-ofrecer_registro' && 'input' in p && p.input) as
                    | { input: DatosConsulta }
                    | undefined;
                  if (!texto && !formulario) return null;
                  return (
                    <div key={m.id} className="space-y-4">
                      {texto &&
                        (esPersona ? (
                          <div className="flex flex-col items-end">
                            <span className={`${etiqueta} text-neutral-400 mb-1.5`}>Vos</span>
                            <p className="max-w-[85%] bg-primary text-white/90 px-4 py-3 rounded-2xl rounded-br-md text-base leading-relaxed whitespace-pre-wrap">
                              {texto}
                            </p>
                          </div>
                        ) : (
                          <div>
                            <span className={`${etiqueta} text-accent-dark block mb-1.5`}>Mesa de entradas</span>
                            <div className="border-l border-accent pl-4 text-base text-neutral-700 leading-relaxed">
                              <TextoAsistente texto={texto} paginas={paginas} />
                            </div>
                          </div>
                        ))}
                      {formulario && conversacionId && <FormularioConsulta key={conversacionId} datos={formulario.input} conversacionId={conversacionId} />}
                    </div>
                  );
                })
              )}

              {escribiendo && (
                <div role="status" aria-label="El asistente está escribiendo">
                  <span className={`${etiqueta} text-accent-dark block mb-1.5`}>Mesa de entradas</span>
                  <span className="border-l border-accent pl-4 flex items-center gap-1.5 h-7" aria-hidden="true">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className="chat-punto w-1.5 h-1.5 rounded-full bg-accent" style={{ animationDelay: `${i * 0.18}s` }} />
                    ))}
                  </span>
                </div>
              )}

              {error && (
                <div className="border-l border-red-700/50 pl-4 text-base text-neutral-500">
                  <p>No pudimos responder en este momento.</p>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        clearError();
                        regenerate();
                      }}
                      className="text-sm tracking-[0.15em] uppercase text-primary hover:text-accent-dark"
                    >
                      Reintentar
                    </button>
                    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="text-sm tracking-[0.15em] uppercase text-accent-dark hover:text-primary">
                      Escribir por WhatsApp
                    </a>
                  </div>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                enviar(input);
              }}
              className="shrink-0 border-t border-neutral-200 bg-white px-4 py-3"
            >
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  rows={1}
                  placeholder="Escribí tu consulta…"
                  aria-label="Mensaje"
                  className="flex-1 resize-none bg-neutral-50 border border-neutral-200 rounded-2xl focus:border-accent px-4 py-2.5 text-base text-neutral-700 placeholder:text-neutral-400 focus:outline-none max-h-28"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || busy}
                  aria-label="Enviar"
                  className="flex-none inline-flex items-center justify-center w-11 h-11 rounded-full bg-primary hover:bg-primary-light disabled:opacity-30 disabled:hover:bg-primary text-white transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-accent"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </button>
              </div>
            </form>

            {/* Transparencia: es un asistente automático; la escribana revisa cada consulta. */}
            <div className="shrink-0 bg-neutral-100 border-t border-neutral-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-neutral-400">
              <span>
                Asistente automático · la escribana revisa cada consulta ·{' '}
                <a href="/privacidad/" target="_blank" className="underline underline-offset-2 hover:text-neutral-600">
                  Privacidad
                </a>
              </span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tracking-[0.15em] uppercase text-accent-dark hover:text-primary transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </section>
        </>
      )}

      {/* Lanzador (2026-12-09): dice qué hay adentro y si la oficina está abierta,
          en vez de un "Iniciar consulta" genérico. Arriba, "Mesa de entradas" con el
          estado; abajo, la acción según el contexto (historial > trámite > general). */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir la mesa de entradas"
          className="group fixed z-50 bottom-5 right-5 md:bottom-7 md:right-7 max-w-[calc(100vw-2.5rem)] flex items-center gap-3.5 rounded-full bg-primary hover:bg-primary-light pl-5 pr-2 py-2 text-left text-white shadow-[0_14px_36px_-10px_rgb(26_41_64/0.7)] ring-1 ring-white/10 transition-all hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent chat-launcher-in"
        >
          <span className="min-w-0 leading-tight">
            <span className="flex items-center gap-1.5 text-[0.6rem] tracking-[0.25em] uppercase text-white/55">
              {atencion && (
                <span
                  className={`inline-block w-1.5 h-1.5 rounded-full ${atencion.abierto ? 'bg-[#4fae86]' : 'bg-accent'}`}
                  aria-hidden="true"
                />
              )}
              Mesa de entradas{atencion && <span className="hidden sm:inline">· {atencion.abierto ? 'abierto ahora' : 'fuera de horario'}</span>}
            </span>
            <span className="block mt-0.5 font-serif text-[1.05rem] truncate">
              {hayHistorial ? (
                'Continuar tu consulta'
              ) : tramite ? (
                // En el celular, un nombre largo se cortaría: ahí dice "este trámite".
                tramite.length > 18 ? (
                  <>
                    <span className="md:hidden">Consultar este trámite</span>
                    <span className="hidden md:inline">Consultar sobre {enMinuscula(tramite)}</span>
                  </>
                ) : (
                  `Consultar sobre ${enMinuscula(tramite)}`
                )
              ) : (
                <>
                  <span className="md:hidden">Iniciar una consulta</span>
                  <span className="hidden md:inline">Consultas, turnos y documentación</span>
                </>
              )}
            </span>
          </span>
          <span
            className="flex-none grid place-items-center w-10 h-10 rounded-full bg-accent text-primary-dark transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </button>
      )}
    </>
  );
}
