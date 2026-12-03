# Auditoría SEO: una página por trámite

**Fecha**: 2026-12-03 · **Sitio**: https://escribaniatocagni.com · **Sigue a**: `docs/auditoria-seo-2026-12-01/` (punto A3)

Archivos de esta carpeta:

| Archivo | Qué es |
|---|---|
| `INFORME.md` | Este documento: diagnóstico, arquitectura, orden y plantilla |
| `cluster-plan.json` | El plan en datos (páginas, palabras clave, enlaces internos) |
| `cluster-map.html` | Mapa interactivo de la estructura. Abrirlo en el navegador |

---

## 1. Diagnóstico

Hoy el sitio es **una sola URL** con nueve servicios descriptos en una línea cada uno. Google
solo puede mostrarlo para búsquedas de marca o de "escribanía en Belgrano". No tiene con qué
responder a la gente que busca **un trámite o una pregunta**: "qué necesito para certificar
una firma", "autorización de viaje para menores", "cómo vender un inmueble heredado".

### Quién ocupa hoy esas búsquedas

Revisé los resultados de 14 búsquedas de trámites. Aparecen tres tipos de sitio:

1. **Organismos oficiales**: Colegio de Escribanos de CABA, buenosaires.gob.ar,
   argentina.gob.ar y Cancillería. Ganan en las búsquedas genéricas ("autorización de viaje
   para menores"). **No se les gana en esas búsquedas**, ni hace falta.
2. **Diarios con notas "cuánto cuesta"**: iProfesional (más de 15 notas solo sobre donación
   en 2026), La Nación, Ámbito y Cronista. Dominan las búsquedas de costo y de novedades.
3. **Estudios con una página por trámite**: por ejemplo stabogados.com.ar. Tienen
   `/sucesiones/tracto-abreviado/`, `/zonas/caba/tracto-abreviado/` y una página por duda
   (`/dudas/que-es-tracto-abreviado/`). **Es el modelo que nos está ganando** en las
   búsquedas con intención de contratar.

**La oportunidad**: en ninguna búsqueda de "trámite + barrio" ("escribanía Belgrano
certificación de firmas", "escribanía Núñez sucesiones") apareció una escribanía de la zona
con una página propia. Ese espacio está libre. Las búsquedas con intención de contratar
("escribano para…", "+ Belgrano", "+ turno") las gana una página de una escribanía real, con
matrícula y dirección, no un organismo ni un diario.

> **Límite de este análisis**: la herramienta de búsqueda que usé devuelve resultados desde
> EE. UU., no desde Google Argentina. Sirve para ver qué tipo de página responde cada
> pregunta y quién compite, **no para medir posiciones ni volúmenes**. El número de
> prioridad (1-100) del plan es un criterio propio: demanda observada × encaje con lo que
> hace la escribanía × chance de posicionar. No es volumen de búsqueda. Para medir de
> verdad, la fuente es Search Console, unas 4-8 semanas después de publicar (ver §6).

---

## 2. Arquitectura

**Un índice (`/tramites`) y 13 páginas de trámite, agrupadas en 5 temas.**

```
/                          landing actual (la grilla 01-09 pasa a enlazar a cada trámite)
└── /tramites              índice: los trámites agrupados por tema
    ├── Firmas y documentos
    │   ├── /tramites/certificacion-de-firmas
    │   ├── /tramites/apostilla-de-la-haya
    │   └── /tramites/actas-notariales
    ├── Familia y autorizaciones
    │   ├── /tramites/autorizacion-de-viaje-menores
    │   ├── /tramites/autorizacion-para-conducir
    │   └── /tramites/poderes
    ├── Inmuebles
    │   ├── /tramites/escritura-compraventa
    │   ├── /tramites/donacion-de-inmueble
    │   └── /tramites/proteccion-de-la-vivienda
    ├── Herencias y patrimonio
    │   ├── /tramites/vender-inmueble-heredado
    │   └── /tramites/testamento
    └── Empresas e inversión
        ├── /tramites/constitucion-de-sociedades
        └── /tramites/fideicomisos
```

### Decisiones de agrupamiento

- **Una página por trámite, no una por pregunta.** stabogados hace una página por duda, pero
  con el volumen de contenido que puede escribir Inés eso da páginas finas que compiten entre
  sí. Las preguntas van **dentro** de cada página como `H2` y en el `FAQPage` de esa página.
  Cada pregunta queda contestada en su propio párrafo, que es lo que Google y las IA citan.
- **Juntas en una sola página**, porque responden la misma intención:
  - certificación de firmas + certificación de copias + firma digital a distancia;
  - donación + reserva de usufructo + "adelanto de herencia" + "donación vs herencia";
  - poder general + poder especial + revocación + poder desde el exterior;
  - tracto abreviado + "vender sin terminar la sucesión" + cesión de derechos hereditarios.
- **Separadas**, porque la búsqueda y quien responde son distintos:
  - apostilla (compite con Cancillería, la busca alguien que se va del país) vs. certificación;
  - testamento vs. donación (una es para después, la otra en vida; se enlazan entre sí);
  - autorización para conducir vs. poderes (en el Colegio son temas distintos).
- **El nombre de la página sigue al lenguaje del que busca, no al del Código.** Se usa
  "vender un inmueble heredado" y no "tracto abreviado", porque es lo que se busca primero.
  El término técnico va en el `H2` y en el texto.
- **Sucesiones no tiene página propia.** La sucesión en sí la tramita un abogado: es la
  respuesta 08 de Inés. La página de sucesiones es **lo que hace la escribanía** dentro de
  una herencia (vender, ceder, inscribir), y así queda honesta.
- **Nada de páginas por barrio** ("certificación de firmas en Núñez", "…en Palermo").
  Cuando es el mismo texto con otro barrio, Google lo trata como *doorway pages*. Belgrano y
  Núñez se nombran en el texto de cada página, que además resuelve el punto A1 de la
  auditoría anterior (el barrio no aparecía en el texto visible).

---

## 3. Orden de producción

Criterio: primero lo que se busca mucho, lo hace solo un escribano y ya tiene contenido
escrito por Inés en las FAQ.

| Ola | Página | Búsqueda principal | También cubre | Base ya escrita |
|---|---|---|---|---|
| **1** | Certificación de firmas | certificar firma escribano | qué llevar, costo, copias, firma digital | FAQ 07 |
| **1** | Escritura de compraventa | escribano para comprar departamento | quién elige escribano, gastos, crédito, otra provincia | FAQ 02-05 |
| **1** | Vender un inmueble heredado | vender inmueble heredado | tracto abreviado, abogado o escribano, cesión | FAQ 08-09 |
| **1** | Autorización de viaje para menores | autorización de viaje menores escribano | un solo progenitor, hasta los 18, plazos | — |
| **2** | Donación de inmueble | donar una propiedad en vida | usufructo, a hijos, vs. herencia, revender | — |
| **2** | Poderes | poder ante escribano | general/especial, para vender, revocar, desde el exterior | — |
| **2** | Autorización para conducir | autorización para manejar escribano | ¿sigue vigente?, salir del país con el auto | — |
| **2** | Apostilla de La Haya | apostilla escribano | partidas, títulos, digital | — |
| **2** | Constitución de sociedades | constituir SRL escribano | SRL vs SAS, plazos, cuotas, libros | FAQ 10 |
| **3** | Testamento | testamento ante escribano | ológrafo vs escritura, costo, autoprotección | — |
| **3** | Actas notariales | acta de constatación | WhatsApp/web, estado de inmueble, notificación | — |
| **3** | Protección de la vivienda | bien de familia CABA | en la compra, desafectar para vender | — |
| **3** | Fideicomisos y desarrollos | fideicomiso inmobiliario escribano | al costo, extinción, escrituración | ficha 09 |

**Notas sobre la ola 3**

- **Protección de la vivienda**: el trámite se puede hacer gratis en el Colegio y en el
  Registro, así que trae poca consulta paga. Conviene como página corta, o como sección
  dentro de compraventa ("se puede afectar en la misma escritura").
- **Fideicomisos**: lo busca poca gente, pero es el cliente de mayor valor (desarrolladores)
  y ya está la ficha ampliada 09. Sirve más para mostrarle a un cliente que para captar
  búsquedas.

Ritmo realista: **una ola por mes**, al ritmo al que Inés pueda revisar. Cuatro páginas
buenas valen más que trece flojas.

---

## 4. Plantilla de cada página de trámite

Entre 700 y 1.200 palabras. Es una página de servicio, no un artículo de blog.

1. **`H1`**: trámite + lugar. Ej.: "Certificación de firmas en Belgrano".
2. **Respuesta en 2-3 líneas** bajo el `H1`: qué es y si lo hacen, en 40-60 palabras. Es el
   párrafo que levantan Google y las IA.
3. **`H2` ¿Cuándo se necesita?**: casos concretos.
4. **`H2` ¿Qué hay que llevar?**: lista de documentos.
5. **`H2` ¿Cuánto tarda?**: plazos reales de la escribanía.
6. **`H2` ¿Cuánto cuesta?**: cómo se calcula (arancel del Colegio, impuestos, quién paga
   qué). No hace falta una cifra fija, pero la sección tiene que estar: las búsquedas de
   costo son las más frecuentes en todos los trámites.
7. **`H2` Preguntas frecuentes**: 3 a 5 preguntas, las de la columna "También cubre".
8. **Cierre**: botón de WhatsApp con mensaje precargado por trámite
   ("Hola, quiero consultar por una certificación de firmas"). Así Analytics muestra qué
   página trae consultas.
9. **Firma**: "Revisado por Inés Tocagni, escribana, Registro Notarial Nº 56 (CABA)" y la
   fecha de última revisión. En contenido legal es la señal de autoridad (E-E-A-T) que más
   pesa.
10. **Enlaces**: a `/tramites`, a 2-3 trámites del mismo tema y a 0-1 de otro tema (están en
    `cluster-plan.json`). El texto del enlace es el nombre del trámite, nunca "clic acá".

**Datos estructurados por página**: `Service` (con `provider` → el `@id` del negocio que ya
emite `Schema.astro`), `BreadcrumbList` y `FAQPage`.

### Enlaces cruzados clave (de un tema a otro)

| Desde | Hacia | Por qué |
|---|---|---|
| Compraventa | Vender inmueble heredado | Muchas ventas vienen de una herencia |
| Donación | Testamento | "¿Qué me conviene: donar o testar?" |
| Donación | Protección de la vivienda | Protección del inmueble familiar |
| Poderes | Compraventa / Heredado | Poder para vender o para firmar desde afuera |
| Certificación de firmas | Viaje de menores / Apostilla | El papel certificado muchas veces se apostilla o se usa para viajar |
| Fideicomisos | Compraventa | Escrituración de unidades |

---

## 5. Contenido (actualizado: Inés no revisa estas páginas, ver CLAUDE.md)

Es contenido legal: **no lo escribe el desarrollador ni una IA sin su revisión** (mismo
criterio que las FAQ). Para cada trámite alcanza con un Word corto o un audio con:

1. Qué documentos hay que traer.
2. Cuánto tarda en su escribanía (no el plazo teórico).
3. Cómo se arma el costo y quién paga qué.
4. Las 3-5 preguntas que más le hacen sobre ese trámite, con su respuesta.
5. Algo que la gente suele hacer mal o no sabe (es lo que diferencia la página de la del
   Colegio).

Con eso armo el borrador con la plantilla y ella lo corrige.

---

## 6. Implementación técnica (cuando llegue el contenido)

- **`src/data/tramites.ts`**: fuente única, mismo criterio que `servicios.ts` y `faqs.ts`.
  De ahí salen las páginas, el índice, el schema, el sitemap y el corpus del chatbot.
- **`src/pages/tramites/[slug].astro`**: con `getStaticPaths`, sale todo a HTML estático y
  sin JS nuevo.
- **`src/pages/tramites/index.astro`**: el índice.
- **`Servicios.astro`**: cada tarjeta 01-09 enlaza a su trámite.
- **`sitemap.xml.ts`**: sumar las URLs (el comentario del archivo ya lo anticipa).
- **`llms.txt` / `llms-full.txt`**: sumar los trámites.
- **`agente.ts`**: el bot puede citar la página del trámite al responder.
- **Medición**: en Search Console → Rendimiento, filtrar por página `/tramites/`, a las
  4-8 semanas de publicar cada ola. Las consultas que aparezcan y no tengan respuesta se
  convierten en preguntas nuevas de esa página.

---

## 7. Lo que no cambia de prioridad

Las páginas por trámite **no reemplazan** a la ficha de Google Maps (Propuesta 1 de la
reunión). Para "escribanía en Belgrano", el mapa con tres escribanías sale antes que
cualquier página. Las páginas por trámite ganan las búsquedas largas, de pregunta, donde el
mapa casi no aparece. **Se hacen en paralelo, no en lugar de la ficha.**

---

## Fuentes consultadas

- Colegio de Escribanos CABA: [apostillas](https://www.colegio-escribanos.org.ar/apostillas/), [autorización de viaje](https://www.colegio-escribanos.org.ar/2020/01/24/autorizacion-de-viaje/), [compraventa](https://www.colegio-escribanos.org.ar/2020/04/24/compraventa/), [autorizaciones de manejo](https://www.colegio-escribanos.org.ar/tema/autorizaciones-de-manejo/), [reglamento de certificación de firmas](https://www.colegio-escribanos.org.ar/2022/07/28/reglamento-unificado-de-certificacion-de-firmas-e-impresiones-digitales/), [actos de última voluntad](https://www.colegio-escribanos.org.ar/registros-de-actos-de-ultima-voluntad-y-de-actos-de-autoproteccion-2), [arancel notarial 2025](https://www.colegio-escribanos.org.ar/noticias/2025_10_28_Arancel-Notarial.pdf)
- Gobierno: [certificación de firmas (GCBA)](https://buenosaires.gob.ar/tramites/certificacion-de-firmas), [viaje al exterior de menores (GCBA)](https://buenosaires.gob.ar/tramites/autorizacion-de-viaje-al-exterior-para-menores-de-18-anos), [autorización de viaje (Nación)](https://www.argentina.gob.ar/servicio/autorizacion-de-viaje-para-menores-de-edad), [bien de familia (Nación)](https://www.argentina.gob.ar/servicio/inscribir-tu-casa-como-bien-de-familia), [constituir una SRL (IGJ)](https://www.argentina.gob.ar/servicio/constituir-una-sociedad-de-responsabilidad-limitada-srl)
- Competencia por trámite: [stabogados — tracto abreviado](https://stabogados.com.ar/civil/sucesiones/tracto-abreviado/), [stabogados — CABA](https://stabogados.com.ar/civil/zonas/caba/tracto-abreviado/), [stabogados — donación](https://stabogados.com.ar/civil/tramites-notariales/donacion-inmueble/), [Estudio Vilaplana — venta en sucesión](https://estudiovilaplana.com.ar/venta-sucesion)
- Prensa (búsquedas de costo): [iProfesional — donar en vida](https://www.iprofesional.com/legales/458842-donar-propiedad-en-vida-cuanto-cuesta-y-cuando-conviene-julio-2026), [La Nación — vender un inmueble heredado](https://www.lanacion.com.ar/propiedades/casas-y-departamentos/como-transferir-una-propiedad-heredada-nid12092025/), [Ámbito — gastos de comprador y vendedor](https://www.ambito.com/real-estate/cuales-son-los-gastos-que-pagan-comprador-y-vendedor-una-propiedad-us100000-caba-y-provincia-n6287354)
