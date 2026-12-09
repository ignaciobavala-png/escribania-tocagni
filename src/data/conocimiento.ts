// Conocimiento de fondo del asistente que NO está en las páginas del sitio.
//
// Sale de la documentación que dejó la escribanía el 2026-12-09:
// - Ley 404 Reguladora de la Función Notarial (texto ordenado 2012).
// - Cuadro de magnitudes del Colegio (julio a diciembre de 2026).
// - Arancel Notarial y Valores del Colegio (octubre de 2026).
//
// Va SIN MONTOS a propósito: precios, alícuotas y topes vencen (los valores del
// Colegio cambian todos los meses) y el sitio no da precios. Los números son la
// fase 3 (`estimar_costo`, docs/asistente-secretaria/PLAN.md), no esto.
// Cada tema es autocontenido y cita su fuente, para poder revisarlo.

export interface Tema {
  tema: string;
  texto: string;
  fuente: string;
}

export const conocimiento: Tema[] = [
  {
    tema: 'Quién elige al escribano',
    texto:
      'Las partes pueden elegir libremente al escribano, sin importar dónde viven ni dónde está el inmueble. Si no se ponen de acuerdo, la ley indica a quién le corresponde: en una compraventa de contado (o con menos del 20% del precio a pagar después), al comprador; si más del 20% del precio queda a pagar después, y en las donaciones, al que vende o dona; en una hipoteca, al acreedor (por ejemplo, el banco); en la cancelación de una hipoteca, al deudor; en un alquiler o leasing, al locador; en un fideicomiso, al fiduciario. En los demás casos, a quien paga los honorarios.',
    fuente: 'Ley 404, arts. 26 y 27',
  },
  {
    tema: 'Qué documentos hace un escribano',
    texto:
      'Escrituras públicas (compraventas, donaciones, poderes, testamentos, sociedades, etc.), actas (dejan constancia de hechos que el escribano presencia), certificados (por ejemplo, certificación de firmas o de copias) y copias o testimonios de las escrituras. Las escrituras y las actas quedan guardadas en el protocolo del registro notarial; los certificados se entregan en original a quien los pide.',
    fuente: 'Ley 404, arts. 20, 21, 82, 93 y 104',
  },
  {
    tema: 'Actas notariales: para qué sirven',
    texto:
      'El escribano puede dejar constancia, a pedido de quien tenga un interés legítimo, de hechos que presencia: el estado de un inmueble o de una cosa, la entrega de documentos, dinero u otras cosas, una notificación o intimación a otra persona en su domicilio, una asamblea o un sorteo. También puede enviar por correo una carta o documentos dejando constancia de su contenido (acta de remisión de correspondencia). En una notificación, si la persona no está o no quiere recibirla, el escribano igual deja constancia de lo ocurrido.',
    fuente: 'Ley 404, arts. 21 inc. d, 85, 86, 87 y 92',
  },
  {
    tema: 'Certificación de firmas',
    texto:
      'La firma se pone delante del escribano, que identifica a la persona con su documento de identidad: no se puede certificar una firma ya puesta. Si el documento tiene partes en blanco, el escribano lo deja asentado. Si está en un idioma que el escribano no conoce, puede pedir antes una traducción. El escribano no certifica firmas en un documento cuyo contenido sea contrario a la ley.',
    fuente: 'Ley 404, arts. 21 inc. a, 98 y 99',
  },
  {
    tema: 'Copias de una escritura',
    texto:
      'La primera copia (o testimonio) es la que el escribano entrega a cada parte; es el título que usa, por ejemplo, el propietario de un inmueble. Si se pierde, se puede pedir una segunda copia o copia de ulterior grado. Las copias simples llevan la leyenda "copia simple" y valen solo para el fin para el que se pidieron. Mientras el protocolo está en la escribanía, la copia la expide el escribano del registro; las escrituras más antiguas se guardan en el Archivo de Protocolos del Colegio de Escribanos, que también expide copias.',
    fuente: 'Ley 404, arts. 104 a 113; Valores del Colegio (Archivo de Protocolos)',
  },
  {
    tema: 'Cómo es la firma de una escritura',
    texto:
      'El escribano lee la escritura antes de que se firme; cualquier compareciente puede pedir leerla por sí mismo. Si alguien no puede firmar, pone su huella digital y otra persona firma a su ruego. Si hay varios otorgantes y no se entrega dinero ni cosas en el acto, pueden firmar a distintas horas del mismo día. Si una de las partes actúa con un poder, el escribano verifica que el poder alcance para ese acto.',
    fuente: 'Ley 404, arts. 78, 79 y 80',
  },
  {
    tema: 'Después de la firma: inscripción',
    texto:
      'Las escrituras que tienen que inscribirse en un registro público (por ejemplo, la compraventa de un inmueble en el Registro de la Propiedad Inmueble) las presenta el propio escribano, dentro del plazo legal.',
    fuente: 'Ley 404, art. 29 inc. i',
  },
  {
    tema: 'Secreto profesional',
    texto:
      'El escribano guarda secreto profesional sobre los actos en que interviene, y lo exige también a sus colaboradores. El protocolo solo se muestra a quienes tienen un interés legítimo (las partes, sus representantes o herederos), por orden judicial o a los inspectores del Colegio.',
    fuente: 'Ley 404, arts. 29 inc. p y 73',
  },
  {
    tema: 'Registro de testamentos y de actos de autoprotección',
    texto:
      'Los testamentos hechos ante escribano se inscriben en el Registro de Actos de Última Voluntad del Colegio de Escribanos de la Ciudad. Es reservado: mientras la persona vive, solo ella (o un apoderado con poder especial) puede pedir informes; después del fallecimiento, los pide el juez de la sucesión. Las instrucciones sobre la propia persona y los bienes para el caso de no poder decidir por sí (actos de autoprotección) se hacen por escritura y se inscriben en el Registro de Actos de Autoprotección del mismo Colegio.',
    fuente: 'Ley 404, arts. 161, 165 y 171',
  },
  {
    tema: 'Qué se paga en una escritura (conceptos, sin montos)',
    texto:
      'El costo de una escritura de compraventa suele reunir: los honorarios del escribano (los rige el Arancel Notarial; en las transmisiones de inmuebles se calculan sobre el valor del inmueble), el impuesto de sellos, los certificados e informes previos y el estudio de títulos, la inscripción en el Registro de la Propiedad y los aportes y fojas del Colegio de Escribanos. En la Ciudad, la compra de la vivienda única, familiar y de ocupación permanente puede estar exenta de sellos hasta cierto monto. El monto exacto depende del valor del inmueble y del caso: lo calcula la escribanía en el presupuesto.',
    fuente: 'Arancel Notarial (oct. 2026); Cuadro de magnitudes (jul.-dic. 2026)',
  },
  {
    tema: 'Honorarios y ética',
    texto:
      'Los honorarios de los escribanos se rigen por el Arancel Notarial. El Código de Ética del Colegio de Escribanos considera falta ofrecer rebajas de honorarios o ventajas en los gastos para captar clientes. El presupuesto se da según el caso.',
    fuente: 'Ley 404, art. 25; Arancel Notarial (oct. 2026)',
  },
  {
    tema: 'Origen de los fondos (prevención de lavado de dinero)',
    texto:
      'Por las normas de la UIF, el escribano tiene que conocer a su cliente y entender la operación. Según el monto y el perfil de riesgo, puede pedir documentación que respalde el origen de los fondos. Si una operación se paga en efectivo, cualquiera sea el monto, queda constancia y quien paga declara bajo juramento de dónde provienen los fondos. El escribano no puede exigir las declaraciones juradas de Ganancias o Bienes Personales, salvo que el cliente lo autorice.',
    fuente: 'Cuadro de magnitudes, UIF Resolución 242/23',
  },
  {
    tema: 'Impuesto a las ganancias en la venta de un inmueble',
    texto:
      'Desde el 1 de enero de 2026, la venta de inmuebles por personas humanas (que no se dedican habitualmente a eso ni actúan como empresa) está exenta del impuesto cedular a las ganancias, también para no residentes. En las ventas de empresas o de quienes construyen y venden de forma habitual puede corresponder una retención que hace el escribano. Conviene confirmar el caso con la escribanía.',
    fuente: 'Cuadro de magnitudes (jul.-dic. 2026)',
  },
  {
    tema: 'Donaciones de bienes en la Provincia de Buenos Aires',
    texto:
      'Si se dona un bien ubicado en la Provincia de Buenos Aires, puede corresponder el impuesto a la transmisión gratuita de bienes de esa provincia. Hay un monto mínimo no imponible, más alto entre padres, hijos y cónyuges, y las donaciones del mismo año se suman para calcularlo. Si se trata de una donación o venta por debajo del valor de mercado entre parientes, también pueden aplicar reglas de Bienes Personales que la escribanía revisa en cada caso.',
    fuente: 'Cuadro de magnitudes (jul.-dic. 2026)',
  },
];

export function bloqueConocimiento(): string {
  const temas = conocimiento.map((t) => `## ${t.tema}\n${t.texto}`).join('\n\n');
  return `\n\n[CONOCIMIENTO GENERAL]\nInformación general provista por la escribanía (Ley 404 y normas del Colegio de Escribanos). Usala para explicar conceptos; no da montos ni resuelve casos concretos.\n\n${temas}`;
}
