import type { ReactNode } from 'react';

// Formato mínimo para las respuestas del asistente: párrafos, listas con guión o
// numeradas, **negrita** y links (markdown o sueltos). Sin librería y sin
// dangerouslySetInnerHTML: todo se arma como elementos de React, así que el
// modelo no puede inyectar HTML.
//
// Links: solo http(s), wa.me, mailto y rutas del propio sitio. Los del dominio
// (https://escribaniatocagni.com/tramites/...) pasan a ruta relativa y abren en la
// misma pestaña: la conversación se guarda y sigue en la página nueva.

const SITIO = /^https?:\/\/(www\.)?escribaniatocagni\.com(?=\/|$)/;
// [texto](url) | url suelta | **negrita**
const TOKEN = /\[([^\]]+)\]\(((?:https?:\/\/|mailto:|\/)[^\s)]+)\)|((?:https?:\/\/|www\.)[^\s<>()]+[^\s<>().,;:!?¿¡"'])|\*\*([^*]+)\*\*/g;

function Enlace({ href, children }: { href: string; children: ReactNode }) {
  const url = href.startsWith('www.') ? `https://${href}` : href;
  const interno = url.startsWith('/') || SITIO.test(url);
  const destino = interno ? url.replace(SITIO, '') || '/' : url;
  return (
    <a
      href={destino}
      {...(interno ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
      className="text-primary underline underline-offset-4 decoration-accent/60 hover:decoration-accent break-words"
    >
      {children}
    </a>
  );
}

/** Texto visible de un link suelto: el nombre de la página si es del sitio,
 *  "WhatsApp" para wa.me, y si no la URL sin protocolo. */
function etiquetaDe(url: string, paginas: Record<string, string>): string {
  if (/wa\.me\//.test(url)) return 'WhatsApp';
  const ruta = url.startsWith('/') ? url : SITIO.test(url) ? url.replace(SITIO, '') || '/' : null;
  if (ruta) {
    const nombre = paginas[ruta.endsWith('/') ? ruta : `${ruta}/`];
    if (nombre) return nombre;
  }
  return url.replace(SITIO, 'escribaniatocagni.com').replace(/^https?:\/\//, '').replace(/\/$/, '');
}

function enLinea(texto: string, clave: string, paginas: Record<string, string>): ReactNode[] {
  const nodos: ReactNode[] = [];
  let ultimo = 0;
  let i = 0;
  for (const m of texto.matchAll(TOKEN)) {
    if (m.index > ultimo) nodos.push(texto.slice(ultimo, m.index));
    const k = `${clave}-${i++}`;
    if (m[1] && m[2]) nodos.push(<Enlace key={k} href={m[2]}>{m[1]}</Enlace>);
    else if (m[3]) nodos.push(<Enlace key={k} href={m[3]}>{etiquetaDe(m[3], paginas)}</Enlace>);
    else if (m[4]) nodos.push(<strong key={k} className="font-semibold text-primary">{enLinea(m[4], k, paginas)}</strong>);
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) nodos.push(texto.slice(ultimo));
  return nodos;
}

const VINETA = /^\s*(?:[-*•]|\d+[.)])\s+/;

export default function TextoAsistente({ texto, paginas = {} }: { texto: string; paginas?: Record<string, string> }) {
  // Bloques separados por línea en blanco; dentro, las líneas con viñeta forman lista.
  const bloques = texto.replace(/\r/g, '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-3">
      {bloques.map((bloque, b) => {
        const lineas = bloque.split('\n');
        const grupos: { lista: boolean; numerada: boolean; lineas: string[] }[] = [];
        for (const l of lineas) {
          const lista = VINETA.test(l);
          const numerada = /^\s*\d+[.)]/.test(l);
          const actual = grupos.at(-1);
          if (actual && actual.lista === lista) actual.lineas.push(l);
          else grupos.push({ lista, numerada, lineas: [l] });
        }
        return grupos.map((g, j) => {
          const k = `${b}-${j}`;
          if (!g.lista) {
            return (
              <p key={k} className="whitespace-pre-line">
                {enLinea(g.lineas.join('\n'), k, paginas)}
              </p>
            );
          }
          const Lista = g.numerada ? 'ol' : 'ul';
          return (
            <Lista key={k} className={`space-y-1.5 pl-5 ${g.numerada ? 'list-decimal' : 'list-disc'} marker:text-accent`}>
              {g.lineas.map((l, n) => (
                <li key={n}>{enLinea(l.replace(VINETA, ''), `${k}-${n}`, paginas)}</li>
              ))}
            </Lista>
          );
        });
      })}
    </div>
  );
}
