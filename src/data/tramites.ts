// Fuente única de las páginas por trámite (/tramites/<slug>). La consumen:
//   - pages/tramites/[...slug].astro, para el índice y cada página
//   - Servicios.astro, para enlazar cada tarjeta 01-09 a sus trámites
//   - sitemap.xml.ts, llms.txt.ts y agente.ts
// Mismo criterio que servicios.ts y faqs.ts: lo que ve la persona, lo que leen
// los buscadores y lo que sabe el chatbot no pueden divergir.
//
// Plan y criterios: docs/auditoria-seo-2026-12-03-tramites/INFORME.md
//
// Se publican sin revisión de Inés (decisión del 2026-12-03: ella no va a
// revisar estas páginas). Por eso el texto es prudente a propósito: sin
// precios, sin plazos en días y sin requisitos que no estén respaldados. Lo que
// depende del caso se deriva a WhatsApp con presupuesto, como su FAQ 04.
// Un `pendiente` en los datos rompe el build: nunca sale texto a medio escribir.
//
// Las preguntas que ya respondió Inés en las FAQ se referencian por número
// ({ faq: '07' }) y se copian textuales: no se reescriben.

import { faqs } from './faqs';
import { phoneWhatsapp } from './contacto';

export type Tema =
  | 'Firmas y documentos'
  | 'Familia y autorizaciones'
  | 'Inmuebles'
  | 'Herencias y patrimonio'
  | 'Empresas e inversión';

export const temas: Tema[] = [
  'Firmas y documentos',
  'Familia y autorizaciones',
  'Inmuebles',
  'Herencias y patrimonio',
  'Empresas e inversión',
];

export interface Seccion {
  titulo: string;
  texto?: string[];
  lista?: string[];
  /** Algo a medio escribir. Si queda alguno, el build falla. */
  pendiente?: string;
}

export interface Pregunta {
  question: string;
  answer: string;
}

export interface Tramite {
  slug: string;
  /** Número de la tarjeta de servicios (01-09) a la que pertenece. */
  servicio: string;
  tema: Tema;
  /** Nombre corto: enlaces, migas de pan, índice. */
  nombre: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  /** Respuesta directa bajo el h1 (40-60 palabras): la que citan Google y las IA. */
  resumen: string;
  secciones: Seccion[];
  preguntas: (Pregunta | { faq: string })[];
  /** Slugs de otros trámites. Solo se muestran los que están visibles. */
  relacionados: string[];
  /** Mensaje precargado de WhatsApp: así Analytics sabe qué página trajo la consulta. */
  whatsapp: string;
  /** Algo a medio escribir del trámite en general. Si queda alguno, el build falla. */
  pendiente?: string;
}

export const tramites: Tramite[] = [
  {
    slug: 'certificacion-de-firmas',
    servicio: '01',
    tema: 'Firmas y documentos',
    nombre: 'Certificación de firmas',
    h1: 'Certificación de firmas en Belgrano y Núñez',
    metaTitle: 'Certificación de firmas en Belgrano — Escribanía Tocagni',
    metaDescription:
      'Certificamos firmas en Av. del Libertador 6328, entre Belgrano y Núñez. Qué hay que llevar, cuánto tarda y cuánto cuesta. Turnos por WhatsApp.',
    resumen:
      'Certificamos firmas en nuestra escribanía de Av. del Libertador 6328, entre Belgrano y Núñez. La escribana da fe de que la firma pertenece a quien firma, por eso tiene que hacerse en su presencia y con DNI vigente. Trabajamos con turno previo.',
    secciones: [
      {
        titulo: '¿Cuándo se necesita?',
        lista: [
          'Contratos privados: boletos, locaciones, cesiones, acuerdos entre partes.',
          'Notas y formularios que un banco u organismo pide con firma certificada.',
          'Declaraciones y autorizaciones que tienen que presentarse ante terceros.',
          'Documentos que se van a usar en el exterior, que después se apostillan.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        lista: [
          'DNI vigente.',
          'El documento sin firmar: la firma se hace delante de la escribana.',
          'Si firmás por una sociedad: el estatuto con la designación vigente de autoridades.',
          'Si firmás por otra persona: el poder que te habilita.',
        ],
      },
      {
        titulo: '¿Cuánto tarda?',
        texto: [
          'La certificación se hace en el turno que coordinamos: firmás delante de la escribana y la certificación queda hecha en ese momento. Si además hay que legalizarla, ese paso se suma después.',
        ],
      },
      {
        titulo: '¿Cuánto cuesta?',
        texto: [
          'El valor depende de la cantidad de firmas y de si la certificación necesita legalización, por ejemplo para presentarla en otra jurisdicción o en el exterior. Escribinos contándonos qué tenés que firmar y te pasamos el valor al coordinar el turno.',
        ],
      },
    ],
    preguntas: [
      { faq: '07' },
      {
        question: '¿Puedo llevar el documento ya firmado?',
        answer:
          'No. La escribana certifica que la firma es tuya porque la ve hacer: el documento tiene que llegar sin firmar y se firma en el momento, en su presencia.',
      },
      { faq: '06' },
      { faq: '01' },
    ],
    relacionados: ['autorizacion-de-viaje-menores', 'poderes', 'apostilla-de-la-haya'],
    whatsapp: 'Hola, quisiera consultar por una certificación de firmas.',
  },

  {
    slug: 'escritura-compraventa',
    servicio: '02',
    tema: 'Inmuebles',
    nombre: 'Escritura de compraventa',
    h1: 'Escritura de compraventa de inmuebles',
    metaTitle: 'Escribano para comprar un departamento en Belgrano — Escribanía Tocagni',
    metaDescription:
      'Escrituras de compraventa en CABA y en todo el país. Quién elige al escribano, qué pasa con el crédito hipotecario y cuánto cuesta escriturar.',
    resumen:
      'Hacemos escrituras de compraventa de departamentos, casas y otros inmuebles, ubicados en la Ciudad o en cualquier provincia. Por regla general, al escribano lo elige quien compra. Antes de firmar te damos un presupuesto con honorarios, impuestos y gastos.',
    secciones: [
      {
        titulo: '¿Qué hace la escribanía en una compraventa?',
        lista: [
          'Estudia los títulos del inmueble para que la compra sea segura.',
          'Pide los certificados de dominio e inhibición y revisa las deudas del inmueble.',
          'Calcula los impuestos y gastos de la operación.',
          'Redacta la escritura y coordina la firma entre comprador y vendedor.',
          'Inscribe la escritura en el Registro de la Propiedad Inmueble.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        texto: [
          'Para empezar alcanza con el DNI de las partes, los datos del inmueble y, si ya lo firmaron, el boleto o la reserva. Quien vende aporta además el título de propiedad. Con eso te enviamos la lista completa para tu caso.',
        ],
      },
      {
        titulo: '¿Cuánto tarda?',
        texto: [
          'Depende de los certificados y del estudio de títulos. Cuando tenemos toda la documentación, coordinamos la fecha de firma con comprador y vendedor.',
        ],
      },
      {
        titulo: '¿Cuánto cuesta escriturar?',
        texto: [
          'Depende del valor del inmueble, de la jurisdicción donde está ubicado y de si corresponde alguna exención o beneficio fiscal. Te preparamos un presupuesto detallado antes de la firma, para que conozcas el costo total de la operación.',
        ],
      },
    ],
    preguntas: [{ faq: '02' }, { faq: '03' }, { faq: '04' }, { faq: '05' }, { faq: '06' }],
    relacionados: ['vender-inmueble-heredado', 'poderes', 'donacion-de-inmueble'],
    whatsapp: 'Hola, quisiera consultar por una escritura de compraventa.',
  },

  {
    slug: 'vender-inmueble-heredado',
    servicio: '05',
    tema: 'Herencias y patrimonio',
    nombre: 'Vender un inmueble heredado',
    h1: 'Cómo vender un inmueble heredado (tracto abreviado)',
    metaTitle: 'Vender un inmueble heredado: tracto abreviado — Escribanía Tocagni',
    metaDescription:
      'Podés vender un inmueble heredado sin inscribirlo antes a nombre de los herederos. Qué es el tracto abreviado, qué se necesita y quién interviene.',
    resumen:
      'Si heredaste un inmueble, podés venderlo sin inscribirlo antes a nombre de los herederos: es el tracto abreviado. Hace falta la declaratoria de herederos o el testamento aprobado, y la orden de inscripción. La sucesión la tramita un abogado; la venta y la escritura, la escribanía.',
    secciones: [
      {
        titulo: '¿Qué es el tracto abreviado?',
        texto: [
          'Lo habitual es inscribir primero el inmueble a nombre de los herederos y recién después venderlo. Con el tracto abreviado, la escritura de venta pasa el inmueble del titular fallecido al comprador en un solo paso. Se evita la inscripción previa a nombre de los herederos y el tiempo que lleva.',
        ],
      },
      {
        titulo: '¿Qué se necesita?',
        lista: [
          'La declaratoria de herederos o el testamento aprobado.',
          'La orden de inscripción del juzgado.',
          'La conformidad de todos los herederos para vender.',
        ],
        texto: ['Al revisar el expediente te indicamos la documentación completa para tu caso.'],
      },
      {
        titulo: 'Si todavía no se puede vender: cesión de derechos hereditarios',
        texto: [
          'Cuando un heredero quiere salir de la herencia antes de que termine la sucesión, puede ceder sus derechos hereditarios. La cesión se hace por escritura pública.',
        ],
      },
      {
        titulo: '¿Cuánto tarda y cuánto cuesta?',
        texto: [
          'Depende del estado del expediente y del valor del inmueble. Revisamos tu caso y te pasamos un presupuesto con el desglose de honorarios, impuestos y gastos.',
        ],
      },
    ],
    preguntas: [{ faq: '09' }, { faq: '08' }],
    relacionados: ['escritura-compraventa', 'testamento', 'donacion-de-inmueble'],
    whatsapp: 'Hola, quisiera consultar por la venta de un inmueble heredado.',
  },

  {
    slug: 'autorizacion-de-viaje-menores',
    servicio: '03',
    tema: 'Familia y autorizaciones',
    nombre: 'Autorización de viaje para menores',
    h1: 'Autorización de viaje para menores de edad',
    metaTitle: 'Autorización de viaje para menores en Belgrano — Escribanía Tocagni',
    metaDescription:
      'Autorizaciones para que menores de 18 años viajen al exterior solos, con uno de sus padres o con terceros. Qué llevar, plazos e inscripción en Migraciones.',
    resumen:
      'Hacemos autorizaciones para que menores de 18 años viajen al exterior: solos, con uno de sus progenitores o con otra persona. Se firman ante la escribana, que después la legaliza y la inscribe en la Dirección Nacional de Migraciones.',
    secciones: [
      {
        titulo: '¿Cuándo hace falta?',
        lista: [
          'Si viaja solo: autorizan ambos progenitores.',
          'Si viaja con uno de sus progenitores: autoriza el otro.',
          'Si viaja con otra persona (abuelos, familiares, un colegio): autorizan ambos progenitores.',
        ],
        texto: [
          'Si la responsabilidad parental está a cargo de uno solo de los progenitores, consultanos: la documentación cambia según el caso.',
        ],
      },
      {
        titulo: '¿Por cuánto tiempo vale?',
        texto: [
          'Se puede otorgar para un viaje puntual, por un plazo determinado o hasta que el menor cumpla 18 años.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        lista: [
          'DNI de quienes autorizan.',
          'DNI o pasaporte del menor.',
          'La documentación que acredite el vínculo, como la partida de nacimiento.',
        ],
      },
      {
        titulo: '¿Cuánto tarda y cuánto cuesta?',
        texto: [
          'La firma se hace en el turno. Después, la escribanía la legaliza y la inscribe en Migraciones. Escribinos con la fecha del viaje y te decimos los tiempos y el costo.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿La autorización queda registrada en Migraciones?',
        answer:
          'Sí. Después de la firma, la escribanía la legaliza y la inscribe en la Dirección Nacional de Migraciones, para que figure en el control al momento de salir del país.',
      },
      { faq: '06' },
      { faq: '01' },
    ],
    relacionados: ['certificacion-de-firmas', 'poderes', 'autorizacion-para-conducir'],
    whatsapp: 'Hola, quisiera consultar por una autorización de viaje para un menor.',
  },
];

// --- Derivados ---------------------------------------------------------------

const porSlug = new Map(tramites.map((t) => [t.slug, t]));

// Con barra final: Cloudflare sirve /tramites/x/index.html y redirige /x -> /x/.
export const urlTramite = (t: Pick<Tramite, 'slug'>) => `/tramites/${t.slug}/`;

export function tramitesDeServicio(numero: string): Tramite[] {
  return tramites.filter((t) => t.servicio === numero);
}

export function relacionadosDe(t: Tramite): Tramite[] {
  // Solo los que existen: un relacionado de una ola futura no da enlace roto.
  return t.relacionados.flatMap((s) => porSlug.get(s) ?? []);
}

export function preguntasDe(t: Tramite): Pregunta[] {
  return t.preguntas.map((p) => {
    if (!('faq' in p)) return p;
    const f = faqs.find((x) => x.number === p.faq);
    if (!f) throw new Error(`tramites.ts: ${t.slug} referencia la FAQ ${p.faq}, que no existe`);
    return { question: f.question, answer: f.answer };
  });
}

export function whatsappDe(t: Tramite): string {
  return `https://wa.me/${phoneWhatsapp}?text=${encodeURIComponent(t.whatsapp)}`;
}

export function pendientesDe(t: Tramite): string[] {
  return [
    ...(t.pendiente ? [t.pendiente] : []),
    ...t.secciones.flatMap((s) => (s.pendiente ? [`${s.titulo} — ${s.pendiente}`] : [])),
  ];
}

// Candado: un texto a medio escribir no llega a producción.
for (const t of tramites) {
  const faltan = pendientesDe(t);
  if (faltan.length > 0) {
    throw new Error(`tramites.ts: "${t.slug}" tiene pendientes:\n  - ${faltan.join('\n  - ')}`);
  }
}
