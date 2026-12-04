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

  // --- Ola 2 (2026-12-04) ------------------------------------------------------

  {
    slug: 'donacion-de-inmueble',
    servicio: '06',
    tema: 'Inmuebles',
    nombre: 'Donación de inmueble',
    h1: 'Donación de un inmueble en vida',
    metaTitle: 'Donar una propiedad en vida: donación de inmueble — Escribanía Tocagni',
    metaDescription:
      'Donación de inmuebles por escritura pública: a hijos, con reserva de usufructo y diferencias con la herencia. Escribanía en Belgrano, CABA.',
    resumen:
      'La donación de un inmueble se hace por escritura pública ante escribano. Es una forma de organizar el patrimonio en vida, por ejemplo a favor de los hijos, y puede hacerse con reserva de usufructo para seguir viviendo en la propiedad o cobrando su alquiler. Antes de donar te explicamos cómo impacta en una herencia y en una venta futura.',
    secciones: [
      {
        titulo: '¿Cuándo conviene donar?',
        lista: [
          'Para transmitir un inmueble a los hijos u otros familiares en vida.',
          'Para ordenar el patrimonio familiar y evitar que todo quede para una sucesión.',
          'Para ayudar a un hijo a acceder a su vivienda.',
        ],
        texto: [
          'No es la única herramienta: según lo que busques, puede convenir más un testamento u otra figura. Lo vemos juntos antes de decidir.',
        ],
      },
      {
        titulo: 'Donación con reserva de usufructo',
        texto: [
          'Quien dona puede reservarse el usufructo: la propiedad pasa a quien recibe la donación, pero quien dona conserva el derecho de usar el inmueble o de cobrar su alquiler mientras viva o durante el plazo que se pacte.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        lista: [
          'DNI de quien dona y de quien recibe la donación.',
          'El título de propiedad del inmueble.',
          'Los datos del estado civil de las partes. Si quien dona está casado, puede hacer falta el asentimiento del cónyuge.',
        ],
        texto: ['Con esos datos te enviamos la lista completa para tu caso.'],
      },
      {
        titulo: '¿Cuánto tarda y cuánto cuesta?',
        texto: [
          'Como en una compraventa, antes de la firma pedimos los certificados del inmueble y revisamos el título. El costo depende de la valuación del inmueble y de su jurisdicción. Te pasamos un presupuesto con el desglose de honorarios, impuestos y gastos.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿Qué diferencia hay entre donar un inmueble y dejarlo en herencia?',
        answer:
          'La donación transmite el inmueble en vida y por escritura pública; la herencia lo transmite después del fallecimiento, a través de una sucesión o un testamento. La donación a un hijo se considera, en principio, un adelanto de su parte en la herencia. Cuál conviene depende de cada familia: lo analizamos en una consulta.',
      },
      {
        question: '¿Se puede vender después un inmueble recibido por donación?',
        answer:
          'Sí. De todas formas, un inmueble donado puede tener particularidades al momento de venderlo o de pedir un crédito con esa garantía. Antes de donar te explicamos cómo puede impactar en una operación futura.',
      },
      { faq: '05' },
      { faq: '06' },
    ],
    relacionados: ['testamento', 'escritura-compraventa', 'proteccion-de-la-vivienda'],
    whatsapp: 'Hola, quisiera consultar por la donación de un inmueble.',
  },

  {
    slug: 'poderes',
    servicio: '03',
    tema: 'Familia y autorizaciones',
    nombre: 'Poderes',
    h1: 'Poderes ante escribano: generales y especiales',
    metaTitle: 'Poder ante escribano en Belgrano: general o especial — Escribanía Tocagni',
    metaDescription:
      'Poderes generales y especiales por escritura pública: para vender, administrar o firmar por otra persona. Cómo se revocan y cómo otorgarlos desde el exterior.',
    resumen:
      'Un poder permite que otra persona actúe en tu nombre: para firmar una escritura, administrar bienes o hacer trámites. Lo otorgamos por escritura pública en nuestra escribanía de Av. del Libertador 6328, entre Belgrano y Núñez. Firma solo quien da el poder; la persona apoderada no necesita estar presente.',
    secciones: [
      {
        titulo: '¿Qué tipo de poder necesito?',
        lista: [
          'Poder especial: para un acto determinado, por ejemplo vender o comprar un inmueble puntual.',
          'Poder general: para administrar bienes y hacer trámites en general.',
          'Poder para juicios: para que un abogado te represente.',
        ],
        texto: [
          'Para actos importantes, como vender un inmueble, el poder tiene que mencionar expresamente esa facultad. Contanos para qué lo necesitás y lo redactamos a la medida.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        lista: [
          'DNI vigente de quien otorga el poder.',
          'Nombre completo y número de documento de la persona apoderada.',
          'Si es para un bien determinado, sus datos: por ejemplo, el título del inmueble o los datos del vehículo.',
        ],
      },
      {
        titulo: '¿Cuánto tarda y cuánto cuesta?',
        texto: [
          'Por lo general, el poder se firma en el turno que coordinamos y se entrega la copia. El valor depende del tipo de poder y de si necesita legalización para usarse en otra jurisdicción o en el exterior. Escribinos y te pasamos el presupuesto.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿Cómo se revoca un poder?',
        answer:
          'Por escritura pública de revocación, que se otorga ante escribano. Conviene además notificar la revocación a la persona apoderada y a quienes hayan recibido el poder, para que no pueda seguir usándolo.',
      },
      {
        question: '¿Puedo dar un poder si estoy en el exterior?',
        answer:
          'Sí. Se puede otorgar en el consulado argentino o ante un notario del país donde estés; en este último caso, por lo general, tiene que llevar la apostilla para valer en la Argentina. Antes de firmarlo, escribinos: te decimos qué tiene que decir para que sirva para lo que necesitás.',
      },
      {
        question: '¿El poder vence?',
        answer:
          'Termina, entre otros casos, cuando se revoca, cuando se cumple el acto para el que se otorgó o por el fallecimiento de quien lo dio. Algunos organismos y bancos piden además que el poder sea reciente: si lo vas a presentar en uno, consultá antes.',
      },
      { faq: '06' },
    ],
    relacionados: ['escritura-compraventa', 'vender-inmueble-heredado', 'apostilla-de-la-haya'],
    whatsapp: 'Hola, quisiera consultar por un poder.',
  },

  {
    slug: 'autorizacion-para-conducir',
    servicio: '03',
    tema: 'Familia y autorizaciones',
    nombre: 'Autorización para conducir',
    h1: 'Autorización para conducir un vehículo',
    metaTitle: 'Autorización para manejar ante escribano — Escribanía Tocagni',
    metaDescription:
      'Autorización notarial para conducir un vehículo que no está a tu nombre, también para salir del país. Qué llevar y cómo se hace. Escribanía en Belgrano.',
    resumen:
      'La autorización para conducir permite que otra persona maneje un vehículo que no está a su nombre. La firma el titular ante la escribana, que la certifica. Se usa sobre todo para salir del país con un vehículo ajeno, donde lo habitual es que la pidan certificada por escribano y legalizada.',
    secciones: [
      {
        titulo: '¿Cuándo se necesita?',
        lista: [
          'Para salir del país con un vehículo que no está a tu nombre.',
          'Cuando el titular quiere dejar constancia de quién está autorizado a usar el vehículo.',
          'Cuando una empresa autoriza a un empleado a manejar un vehículo de la sociedad.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        lista: [
          'DNI del titular del vehículo (o de todos los titulares, si son varios).',
          'El título del automotor o la cédula de identificación.',
          'Nombre completo y número de documento de quien va a conducir.',
          'Si el titular es una sociedad: el estatuto y la designación vigente de autoridades.',
        ],
      },
      {
        titulo: '¿Cuánto tarda y cuánto cuesta?',
        texto: [
          'La autorización se firma en el turno. Si es para salir del país, después se legaliza: escribinos con la fecha del viaje para coordinar los tiempos. El valor depende de si lleva legalización.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿Alcanza con la cédula azul o con la autorización digital?',
        answer:
          'Para circular dentro del país, la cédula de autorizado o la autorización digital suelen ser suficientes. Para cruzar la frontera con un vehículo ajeno, lo habitual es que pidan la autorización del titular certificada por escribano y legalizada. Los requisitos los fija la Aduana y pueden cambiar: consultanos antes del viaje.',
      },
      {
        question: '¿La autorización puede ser por un plazo determinado?',
        answer:
          'Sí. Puede otorgarse para un viaje puntual o por un plazo determinado, y conviene indicar en ella el destino cuando es para salir del país.',
      },
      { faq: '01' },
    ],
    relacionados: ['autorizacion-de-viaje-menores', 'poderes', 'certificacion-de-firmas'],
    whatsapp: 'Hola, quisiera consultar por una autorización para conducir.',
  },

  {
    slug: 'apostilla-de-la-haya',
    servicio: '01',
    tema: 'Firmas y documentos',
    nombre: 'Apostilla de La Haya',
    h1: 'Apostilla de La Haya y legalizaciones',
    metaTitle: 'Apostilla de La Haya en Belgrano: partidas, títulos y poderes — Escribanía Tocagni',
    metaDescription:
      'Gestionamos la apostilla de La Haya de documentos que vas a usar en el exterior: partidas, títulos, poderes y certificaciones. Escribanía en Belgrano, CABA.',
    resumen:
      'La apostilla de La Haya es el sello que hace valer un documento argentino en otro país que forma parte de la Convención de La Haya. Desde la escribanía gestionamos la apostilla de documentos notariales y te orientamos con partidas, títulos y otros documentos públicos que vas a presentar en el exterior.',
    secciones: [
      {
        titulo: '¿Cuándo se necesita?',
        lista: [
          'Para usar en el exterior un poder, una autorización o una firma certificada en la Argentina.',
          'Para presentar partidas de nacimiento, matrimonio o defunción en otro país.',
          'Para presentar títulos y certificados de estudio en el exterior.',
          'Para trámites de ciudadanía, residencia o trabajo fuera del país.',
        ],
      },
      {
        titulo: 'Apostilla o legalización',
        texto: [
          'La apostilla sirve para los países que forman parte de la Convención de La Haya. Para los demás, en cambio, el documento sigue el camino de la legalización, que suele terminar en el consulado del país de destino. Contanos a qué país va y te decimos cuál corresponde.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        texto: [
          'El documento original que tenés que apostillar y tu DNI. Si el documento todavía no existe, por ejemplo un poder para usar afuera, lo otorgamos y lo apostillamos en el mismo trámite.',
        ],
      },
      {
        titulo: '¿Cuánto tarda y cuánto cuesta?',
        texto: [
          'Depende del tipo de documento y de si necesita pasos previos antes de la apostilla. Escribinos qué documento tenés y para qué país es, y te pasamos tiempos y costo.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿Todos los documentos se apostillan en el mismo lugar?',
        answer:
          'No. Según el documento, la apostilla la coloca el Colegio de Escribanos o la Cancillería, y algunos documentos necesitan antes una legalización previa. Te indicamos qué camino sigue el tuyo.',
      },
      {
        question: '¿La apostilla puede ser digital?',
        answer:
          'Para algunos documentos existe la apostilla digital, que se verifica en línea. Conviene confirmar antes que el organismo del país de destino la acepte.',
      },
      { faq: '07' },
    ],
    relacionados: ['certificacion-de-firmas', 'poderes', 'autorizacion-de-viaje-menores'],
    whatsapp: 'Hola, quisiera consultar por una apostilla.',
  },

  {
    slug: 'constitucion-de-sociedades',
    servicio: '04',
    tema: 'Empresas e inversión',
    nombre: 'Constitución de sociedades',
    h1: 'Constitución de sociedades: S.A. y S.R.L.',
    metaTitle: 'Constituir una SRL o SA ante escribano en CABA — Escribanía Tocagni',
    metaDescription:
      'Constitución de sociedades anónimas y de responsabilidad limitada: estatuto, escritura, inscripción en IGJ y rúbrica de libros. Escribanía en Belgrano, CABA.',
    resumen:
      'Constituimos sociedades anónimas (S.A.) y de responsabilidad limitada (S.R.L.): redactamos el estatuto, otorgamos la escritura constitutiva y seguimos la inscripción en la Inspección General de Justicia (IGJ) o en la jurisdicción que corresponda, hasta la rúbrica de los libros societarios.',
    secciones: [
      {
        titulo: '¿Qué hace la escribanía?',
        lista: [
          'Te asesora sobre el tipo societario que conviene para tu proyecto.',
          'Redacta el estatuto: denominación, objeto, capital, sede y administración.',
          'Otorga la escritura constitutiva con la firma de los socios.',
          'Acompaña la inscripción ante la IGJ o la Dirección Provincial de Personas Jurídicas.',
          'Gestiona la rúbrica de los libros societarios.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        lista: [
          'DNI y CUIT o CUIL de cada socio, con estado civil, domicilio y profesión.',
          'Dos o tres opciones de nombre para la sociedad.',
          'La actividad que va a realizar, el capital y la sede social.',
          'Quiénes van a integrar la administración o el directorio.',
        ],
      },
      {
        titulo: '¿Cuánto cuesta?',
        texto: [
          'Depende del tipo societario, del capital y de la jurisdicción de inscripción, que fija sus propias tasas. Te pasamos un presupuesto que incluye honorarios, tasas y publicaciones.',
        ],
      },
    ],
    preguntas: [
      { faq: '10' },
      {
        question: '¿S.A. o S.R.L.: cuál me conviene?',
        answer:
          'Depende de la cantidad de socios, de cómo piensan administrar la sociedad y de sus planes a futuro, por ejemplo incorporar inversores. Lo vemos en una consulta antes de redactar el estatuto.',
      },
      {
        question: '¿Hacen también trámites para sociedades ya constituidas?',
        answer:
          'Sí: reformas del estatuto, designación de autoridades, cambios de sede, cesión de cuotas, venta de acciones, rúbrica de libros y actas de asamblea, entre otros.',
      },
    ],
    relacionados: ['fideicomisos', 'poderes', 'certificacion-de-firmas'],
    whatsapp: 'Hola, quisiera consultar por la constitución de una sociedad.',
  },

  // --- Ola 3 (2026-12-04) ------------------------------------------------------

  {
    slug: 'testamento',
    servicio: '06',
    tema: 'Herencias y patrimonio',
    nombre: 'Testamento',
    h1: 'Testamento ante escribano',
    metaTitle: 'Hacer un testamento ante escribano en Belgrano — Escribanía Tocagni',
    metaDescription:
      'Testamento por escritura pública: cómo se hace, qué diferencia tiene con el ológrafo y qué son los actos de autoprotección. Escribanía en Belgrano, CABA.',
    resumen:
      'El testamento por escritura pública se otorga ante la escribana y dos testigos, y queda guardado en su protocolo e inscripto en el registro del Colegio de Escribanos. Así no se pierde, no hay dudas sobre su validez y tus herederos pueden encontrarlo. Se puede modificar o revocar en cualquier momento.',
    secciones: [
      {
        titulo: '¿Para qué sirve un testamento?',
        lista: [
          'Para decidir a quién dejar una parte de tus bienes.',
          'Para hacer legados: un bien determinado a una persona determinada.',
          'Para ordenar la herencia y evitar conflictos entre herederos.',
        ],
        texto: [
          'Si tenés herederos forzosos (hijos, padres o cónyuge), la ley les reserva una parte de la herencia y solo podés disponer libremente del resto. Te explicamos cómo se aplica a tu familia antes de redactarlo.',
        ],
      },
      {
        titulo: 'Testamento por escritura o testamento ológrafo',
        texto: [
          'El testamento ológrafo es el que se escribe a mano, entero, con fecha y firma de quien lo hace. Es válido, pero puede perderse, aparecer tarde o discutirse. El testamento por escritura pública lo redacta la escribana con vos, se firma ante dos testigos y queda registrado: es la forma más segura de que se cumpla.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        lista: [
          'DNI vigente.',
          'Los datos de las personas a las que querés dejar bienes.',
          'Si querés dejar bienes determinados, sus datos: por ejemplo, el título del inmueble.',
        ],
        texto: ['Los testigos los podemos coordinar nosotros.'],
      },
      {
        titulo: '¿Cuánto cuesta?',
        texto: [
          'Depende del contenido del testamento. Escribinos y te pasamos el presupuesto. Es un trámite que se hace una vez y se puede actualizar cuando cambie tu situación.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿Puedo cambiar el testamento después?',
        answer:
          'Sí. Un testamento se puede modificar o revocar en cualquier momento, otorgando uno nuevo. Conviene revisarlo cuando cambia la situación familiar o patrimonial.',
      },
      {
        question: '¿Qué es un acto de autoprotección?',
        answer:
          'Es una escritura en la que dejás indicado quién querés que te asista o te represente, y qué decisiones de salud o de vida querés que se respeten, si algún día no pudieras decidir por vos. También se inscribe en un registro del Colegio de Escribanos.',
      },
      {
        question: '¿Qué conviene más: donar o hacer un testamento?',
        answer:
          'La donación transmite los bienes en vida; el testamento, después del fallecimiento, y se puede cambiar hasta el último momento. Muchas veces se combinan. Lo vemos en una consulta según lo que quieras lograr.',
      },
      { faq: '08' },
    ],
    relacionados: ['donacion-de-inmueble', 'vender-inmueble-heredado', 'poderes'],
    whatsapp: 'Hola, quisiera consultar por un testamento.',
  },

  {
    slug: 'actas-notariales',
    servicio: '08',
    tema: 'Firmas y documentos',
    nombre: 'Actas notariales',
    h1: 'Actas notariales de constatación y notificación',
    metaTitle: 'Acta de constatación notarial en CABA — Escribanía Tocagni',
    metaDescription:
      'Actas notariales para constatar mensajes de WhatsApp, páginas web o el estado de un inmueble, y para notificar o intimar. Escribanía en Belgrano, CABA.',
    resumen:
      'En un acta notarial la escribana deja constancia de lo que ve y oye: el contenido de una página web, mensajes en un celular, el estado de un inmueble o la entrega de una notificación. Es un instrumento público, por eso sirve como prueba ante un juicio, una aseguradora o la otra parte.',
    secciones: [
      {
        titulo: '¿Qué se puede constatar?',
        lista: [
          'Mensajes de WhatsApp, correos o publicaciones en redes, en tu celular o computadora.',
          'El contenido de una página web en un momento determinado.',
          'El estado de un inmueble: al entregar o recibir un alquiler, o antes y después de una obra vecina.',
          'Asambleas, sorteos e inventarios.',
        ],
      },
      {
        titulo: 'Actas de notificación e intimación',
        texto: [
          'La escribana entrega personalmente una nota o una intimación en el domicilio que nos indiques y deja constancia de cómo, cuándo y a quién la entregó. Así queda probado que la otra parte la recibió.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        texto: [
          'Tu DNI y, según el caso, el dispositivo donde está lo que hay que constatar, la dirección del inmueble o el texto de la notificación. Escribinos antes y te decimos qué preparar.',
        ],
      },
      {
        titulo: '¿Cuánto tarda y cuánto cuesta?',
        texto: [
          'Depende de si el acta se hace en la escribanía o requiere ir a un lugar, y de lo que haya que constatar. Contanos tu caso y te pasamos tiempos y costo.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿La escribana opina sobre lo que constata?',
        answer:
          'No. La escribana deja constancia de lo que percibe, sin calificarlo ni interpretarlo. Lo que se haga después con esa prueba lo define cada persona con su abogado.',
      },
      {
        question: '¿Por qué no alcanza con una captura de pantalla?',
        answer:
          'Una captura se puede editar y la otra parte puede discutirla. En el acta, la escribana da fe de que el contenido estaba ahí, en ese momento y en ese dispositivo.',
      },
      { faq: '06' },
      { faq: '01' },
    ],
    relacionados: ['certificacion-de-firmas', 'poderes', 'escritura-compraventa'],
    whatsapp: 'Hola, quisiera consultar por un acta notarial.',
  },

  {
    slug: 'proteccion-de-la-vivienda',
    servicio: '02',
    tema: 'Inmuebles',
    nombre: 'Protección de la vivienda',
    h1: 'Protección de la vivienda (ex bien de familia)',
    metaTitle: 'Protección de la vivienda (bien de familia) en CABA — Escribanía Tocagni',
    metaDescription:
      'Afectación de tu casa al régimen de protección de la vivienda, el ex bien de familia: qué protege, cómo se hace en la escritura y cómo se desafecta para vender.',
    resumen:
      'El régimen de protección de la vivienda, que reemplazó al bien de familia, protege la casa donde vivís frente a deudas posteriores a su inscripción, con algunas excepciones que fija la ley. Se puede afectar en la misma escritura de compra o más adelante, y desafectar cuando quieras vender.',
    secciones: [
      {
        titulo: '¿Qué protege y qué no?',
        texto: [
          'La vivienda afectada no puede ser ejecutada por deudas posteriores a la inscripción. La protección no alcanza a todas las deudas: por ejemplo, no cubre los impuestos y las expensas del propio inmueble. Te explicamos el alcance para tu caso.',
        ],
      },
      {
        titulo: '¿Cuándo se hace?',
        lista: [
          'En la misma escritura de compra: es el momento más simple, porque se hace en el mismo acto.',
          'Después, sobre una vivienda que ya es tuya.',
        ],
      },
      {
        titulo: 'Desafectar para vender',
        texto: [
          'Si querés vender o hipotecar una vivienda protegida, según el caso puede hacer falta desafectarla antes o en la misma escritura. Si comprás otra vivienda, en algunos casos la protección se puede trasladar a la nueva. Consultanos antes de firmar el boleto.',
        ],
      },
      {
        titulo: '¿Qué hay que llevar?',
        lista: [
          'DNI de los titulares.',
          'El título de propiedad.',
          'Los datos de las personas que viven en la vivienda y se quieren proteger.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿Tiene costo?',
        answer:
          'Si se hace dentro de una escritura de compra, se suma a esa operación. Hecha por separado, depende del caso: escribinos y te pasamos el presupuesto.',
      },
      { faq: '04' },
    ],
    relacionados: ['escritura-compraventa', 'donacion-de-inmueble', 'testamento'],
    whatsapp: 'Hola, quisiera consultar por la protección de la vivienda.',
  },

  {
    slug: 'fideicomisos',
    servicio: '07',
    tema: 'Empresas e inversión',
    nombre: 'Fideicomisos y desarrollos',
    h1: 'Fideicomisos inmobiliarios y desarrollos',
    metaTitle: 'Escribano para fideicomiso inmobiliario en CABA — Escribanía Tocagni',
    metaDescription:
      'Acompañamiento notarial de fideicomisos inmobiliarios: constitución, adhesiones, reglamento de propiedad horizontal, escrituración de unidades y extinción.',
    resumen:
      'Acompañamos a desarrolladores e inversores en fideicomisos inmobiliarios y desarrollos, desde la compra del terreno hasta la escrituración de las unidades y la extinción del fideicomiso. La intervención de la escribanía desde el inicio evita problemas al momento de escriturar.',
    secciones: [
      {
        titulo: 'Qué hacemos en cada etapa',
        lista: [
          'Adquisición del inmueble.',
          'Estructuración jurídica del proyecto.',
          'Constitución de sociedades y fideicomisos.',
          'Adhesiones, boletos y cesiones.',
          'Reglamentos de Propiedad Horizontal.',
          'Escrituración de unidades.',
          'Extinción de fideicomisos.',
          'Inscripciones registrales.',
        ],
      },
      {
        titulo: '¿Qué es un fideicomiso inmobiliario?',
        texto: [
          'Es un contrato por el que los aportes de inversores y el terreno quedan a nombre de un fiduciario, que los administra para construir y después entregar las unidades. Esos bienes quedan separados del patrimonio de las partes, lo que da seguridad a quienes invierten.',
        ],
      },
      {
        titulo: 'Si compraste una unidad en un fideicomiso',
        texto: [
          'Cuando la obra termina, cada unidad se escritura a nombre de su adquirente. Si sos parte de un fideicomiso y querés saber en qué estado está tu escrituración, escribinos con los datos del proyecto.',
        ],
      },
    ],
    preguntas: [
      {
        question: '¿También intervienen en fideicomisos que no son inmobiliarios?',
        answer:
          'Sí. Constituimos, modificamos y extinguimos fideicomisos civiles, por ejemplo para administrar bienes a favor de un familiar.',
      },
      { faq: '05' },
    ],
    relacionados: ['constitucion-de-sociedades', 'escritura-compraventa', 'testamento'],
    whatsapp: 'Hola, quisiera consultar por un fideicomiso o un desarrollo inmobiliario.',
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
