# Escribania Tocagni — Landing Page

> **Este archivo es la fuente de verdad del proyecto y se edita a mano.**
> `AGENTS.md` lo genera `brain-agents-inject` en cada SessionStart y se
> sobreescribe entero (no preserva secciones). Antes `CLAUDE.md` era un symlink
> a `AGENTS.md`, asi que la doc del proyecto se perdia en cada sesion. Ahora son
> dos archivos independientes: **la doc del proyecto va aca, nunca en AGENTS.md.**

## Cliente

Escribania (notaria) en Belgrano, Ciudad de Buenos Aires. **Mas de diez anos**
de trayectoria — el sitio decia "veinte" hasta el 2026-08-04, pero el Word con
los textos definitivos dice diez y se respeto lo que escribio la escribana.

Escribana titular: **Ines Tocagni**, Registro Notarial N° 56 (CABA).

Nueve servicios, numerados 01-09 en el sitio: certificaciones, operaciones
inmobiliarias, poderes y autorizaciones, sociedades, sucesiones, planificacion
patrimonial, fideicomisos, actas notariales y desarrollos inmobiliarios.

> El apellido correcto es **Tocagni**. Unificado el 2026-08-04: sitio, Worker,
> directorio del repo y `name` de `package.json` usan todos esa grafia. Si
> aparece "togcani" en algun lado, es un rastro viejo (el diario de brain-data
> registra asi las sesiones anteriores a esa fecha, porque toma el nombre de la
> carpeta).

## Stack

| Capa | Tecnologia |
|------|------------|
| Framework | Astro 7 (SSG, output: "static") |
| Estilos | Tailwind CSS v4 (Vite plugin `@tailwindcss/vite`) |
| Deploy | Cloudflare Workers Static Assets (Wrangler v4) |
| Package | pnpm |
| Lenguaje | TypeScript strict |

**Casi 0 JS en el cliente.** Salvo la isla del chatbot (`ChatWidget.tsx`, ver
"Chatbot" mas abajo), cualquier feature nueva se resuelve con HTML + CSS antes
de considerar JavaScript (ver el menu movil como ejemplo). El `dist` pesa
~384 KB, de los cuales ~300 KB son imagenes.

### Dependencias

- `@astrojs/react` + `react` / `react-dom` — la isla del chatbot (`ChatWidget.tsx`).
- `@astrojs/cloudflare` — adapter para la ruta on-demand `/api/chat`. El resto
  de las paginas sigue pre-renderizado a estatico.
- `ai` + `@ai-sdk/react` + `workers-ai-provider` — el chat (ver "Chatbot").

No removerlas: sin el adapter no hay endpoint y sin React no hay isla.

## Deploy

```bash
pnpm run build          # genera dist/
pnpm exec wrangler deploy # sube a Cloudflare Workers
```

**En produccion desde el 2026-08-04: https://escribaniatocagni.com**

El dominio es **`.com`** — no se consiguio el `.com.ar`. Vive como custom domain
del Worker, con los nameservers de Cloudflare (`abby`/`ricardo.ns.cloudflare.com`)
y certificado emitido por ellos. El `site` de `astro.config.mjs` es la fuente
unica: de ahi salen el canonical, las etiquetas `og:` y el `@id` del schema.

URL vieja, sigue respondiendo: `https://escribania-tocagni.ethoslogliberty.workers.dev`

### Los dominios se declaran en `wrangler.jsonc`

Apex y `www` son los dos custom domains del Worker y viven en el array `routes`
con `custom_domain: true`. Al deployar, **Cloudflare crea y gestiona los
registros DNS solo** — no hay que tocar el panel de DNS.

- `www` daba **522** cuando era un CNAME hecho a mano: el registro resolvia, pero
  como el hostname no estaba registrado en el Worker, Cloudflare buscaba un
  servidor de origen que no existe. Un CNAME a la raiz no alcanza; el hostname
  tiene que estar en `routes`.
- **`workers_dev: true` esta puesto a proposito.** Declarar `routes` apaga
  workers.dev por defecto y la URL empieza a dar 404 — justo la que sirve para
  verificar deploys sin CDN de por medio.
- No hay redirect de `www` al apex: los dos sirven el mismo HTML y el
  `<link rel="canonical">` le dice a Google cual es la buena.

Cuenta Cloudflare: `ethoslogliberty@gmail.com` (Neo Nach).

> **Cache**: el dominio esta detras del CDN de Cloudflare. Despues de un deploy
> puede seguir sirviendo la version anterior un rato (`cf-cache-status: HIT`).
> Si hay que verificar un cambio recien subido, pegarle a la URL de
> `workers.dev`, que no cachea, o mandar un query string cualquiera.

## Tema visual

Diseno editorial estilo revista de alta costura (Vogue, Architectural Digest):
tipografia grande, reglas doradas finas, lineas divisorias, numeracion de
secciones, layout de columnas asimetrico.

Paleta refinada definida en `src/styles/global.css` via `@theme`:

| Token | Color | Uso |
|-------|-------|-----|
| `--color-primary` | #1a2940 (navy calido) | Fondo hero, footer, tipografia destacada |
| `--color-accent` | #b8944c (bronze muted) | Reglas divisorias, numeros, acentos sutiles |
| `--color-neutral-*` | escala 50-900 (taupe calido) | Fondos, texto, bordes |

### Tipografias

| Token | Familia | Uso |
|-------|---------|-----|
| `--font-serif` | Playfair Display | Headings, numeros de seccion |
| `--font-sans` | Inter | Cuerpo, labels, nav |
| `--font-roman` | Cinzel (fallback Trajan Pro) | Marca del hero + firma de la escribana |

Cinzel es una digitalizacion de la capital romana inscripcional (misma familia
de formas que Trajan). Evoca derecho romano y transmite solidez. Se usa en
**exactamente dos lugares, y los dos son la marca**:

1. El bloque `Escribanía / TOCAGNI` del hero (`Hero.astro`)
2. La firma `Inés Tocagni` bajo el retrato (`QuienesSomos.astro`)

Decidido con la clienta el 2026-08-04. Pidio que "Tocagni" tuviera la misma
tipografia que "Escribania", en mayuscula, "sin tanto borde redondeado, mas
seriedad y elegancia". Se probaron las tres: Playfair (la serif del resto del
sitio) e Inter en caja alta — Inter cumple lo de "misma tipografia" pero es
geometrica y redonda, que es justo lo que no queria. Cinzel resuelve las tres
cosas y ata el hero con la firma.

**No extenderla a headings de seccion ni a cuerpo de texto**: esos siguen siendo
Playfair e Inter. Si Cinzel aparece en un tercer lugar deja de leerse como marca.

**Las fuentes son autoalojadas** (desde el 2026-12-01): se declaran en `fonts` de
`astro.config.mjs` (proveedor Google, se bajan en el build a `/_astro/fonts`) y se
inyectan con `<Font>` en `Layout.astro`. `global.css` las usa como
`var(--font-cinzel)` etc.: un layout nuevo sin `<Font>` se queda sin tipografia. Google entrega un archivo variable por familia (3 woff2 en total), asi
que sumar pesos no agrega descargas. Solo se precarga Cinzel (la del `h1`).

Detalle: las capitales inscripcionales necesitan aire entre letras o se
empastan, por eso el `h1` lleva `tracking-[0.08em]`. El tamano quedo en
`5xl / 6xl / 5rem` (no `8xl` como cuando era Playfair en caja baja: la caja alta
ocupa mucho mas ancho).

### Reglas de diseno

- Regla dorada fina (`w-16 h-px`) al inicio de cada seccion
- Labels en uppercase con `tracking-[0.3em]`
- Titulos grandes en Playfair Display con `tracking-tight`
- Numeros de seccion en la tipografia serif (01, 02, 03...)
- Sin iconos decorativos: la unica imagen del sitio es el retrato de la escribana
- Bordes sutiles (`divide-x`, `border-t`) en `white/8` o `neutral/200`

### Escala tipografica

La escala se subio un escalon en toda la pagina (`xs`→`sm`, `sm`→`base`,
`base`→`lg`; titulos de seccion `3xl/4xl`→`4xl/5xl`) para mejorar legibilidad.
El minimo para cuerpo de texto es `text-base`; **no volver a `text-sm`** en
parrafos ni en datos de contacto.

### Ritmo vertical

Todas las secciones usan `py-16 md:py-20` (antes `py-24 md:py-32`). El hero es
`min-h-[76vh] md:min-h-[80vh]`, no `min-h-screen`. El footer cierra con `pb-5`
para que el copyright quede contra el borde inferior de la pagina.

## Estructura

```
src/
├── components/
│   ├── Header.astro       → nav + menu movil <details> (sin wordmark ni telefono)
│   ├── WhatsappFab.astro  → FAB viejo; ya no se importa (ver "Chatbot")
│   ├── ChatWidget.tsx     → isla React: launcher + panel del asistente
│   ├── Hero.astro         → marca centrada en Cinzel caja alta, regla dorada
│   ├── QuienesSomos.astro → 2 columnas: texto (7/12) | retrato + firma (5/12)
│   ├── Servicios.astro    → grilla numerada 01-09, hover/scroll-reveal en CSS
│   ├── Faq.astro          → acordeon 01-10 con <details name="faq"> + JSON-LD
│   ├── Contacto.astro     → footer navy, datos en grid, franja de mapa full-bleed
│   └── Schema.astro       → JSON-LD del negocio (no renderiza nada visible)
├── data/contacto.ts       → fuente unica de telefono, email y URL del mapa
├── data/servicios.ts      → fuente unica de los 9 servicios y las etapas del 09
├── data/faqs.ts           → fuente unica de las 10 FAQ (acordeon + corpus del bot)
├── data/agente.ts         → buildSystemPrompt() del chatbot
├── data/tramites.ts       → fuente unica de las paginas por tramite
├── pages/tramites/[...slug].astro → indice /tramites + una pagina por tramite
├── pages/api/chat.ts      → endpoint on-demand del chat (Workers AI)
├── layouts/Layout.astro   → base HTML, meta tags, Open Graph, <Font> (prop noindex para el 404)
├── pages/404.astro        → error propio en castellano (noindex, status 404 real)
├── pages/index.astro      → unica pagina (landing single-page)
└── styles/global.css      → Tailwind v4 + @theme tokens
```

### Bloque de contacto

Grilla de dos columnas con **direccion y email a fila completa** (`wide` en
`contactInfo`), y telefono y horario compartiendo la del medio. En media columna
el email largo desbordaba sobre el horario, y cortado en dos se leia raro.
El `<wbr>` despues de la `@` queda como reserva para celulares de 360 px o menos.

### Datos reales

Todos confirmados el 2026-08-04, ya no queda ningun placeholder de contacto.

- Direccion: **Av. del Libertador 6328, piso 5º of. 501 - C.A.B.A.**
- Coordenadas: -34.55368, -58.45052 (Nominatim, Belgrano/Barrio Chino)
- Telefono: **+54 9 11 5527-6746**. Lleva el **9** despues del 54 por ser celular;
  sin eso `wa.me` no abre el chat.
- Email: **administracion@escribaniatocagni.com.ar** (era `info@` hasta el
  2026-09-27, Ines confirmo `administracion@`) — ojo, `.com.ar` mientras que el
  dominio del sitio es `.com`. **No es un error**: se decidio con Ines, la
  casilla no depende del dominio del sitio. Si rebotan mails, mirar esto primero.
- Registro Notarial **N° 56** (CABA), matricula **5545**. Desde el 2026-12-04 el registro enlaza a la nomina publica del Colegio de Escribanos (pedido de Ines, para dar confianza): es un formulario sin URL por escribano, asi que se enlaza la busqueda y se indica "Registro 56". La matricula va solo en el schema. Su ficha del Colegio ya tiene Libertador 6328 y barrio **Belgrano**. Reemplazo a la "Matricula Profesional
  N° XXXX" que era placeholder.
- En `Contacto.astro` los datos son enlaces, no texto: direccion → Google Maps,
  telefono → `wa.me`, email → `mailto:`. El numero vive dos veces con formato
  distinto (`phoneDisplay` para mostrar, `phoneWhatsapp` solo digitos para
  `wa.me`): **al cambiarlo hay que tocar los dos.**
  `wa.me` quiere codigo de pais y **sin el 15**: `+54 11 4444-5555` → `541144445555`

**Grafia de los ordinales**: la escribana pidio `Nº 56` y `piso 5º`, **sin punto**
(no `N.º` ni `5.º`). Aplica a todo el sitio.

### Assets en `public/`

| Archivo | Origen |
|---------|--------|
| `escribana.jpg` | Retrato 768x1024 provisto por el cliente (retocado). Lo usa el schema de `Person` |
| `escribana.avif` / `.webp` | Mismo retrato, 35/45 KB contra 112 KB; los sirve el `<picture>` de `QuienesSomos.astro`. Si cambia la foto, regenerar los tres (comando en el comentario) |
| `_headers` | HSTS (sin `includeSubDomains`), `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`. Solo alcanza a los estaticos; el adapter le suma su `Cache-Control` de `/_astro/*` |
| `robots.txt` | Solo la linea del `Sitemap`: las reglas las antepone Cloudflare (robots gestionado). Se controlan en el panel: Seguridad → Configuracion → "Politicas de acceso de Crawler y Agent de IA". El 2026-12-03 se paso **Entrenamiento** a Permitir (por el GEO: la escribania quiere que las IA la nombren). El 2026-12-04 se paso **Agentes** a Permitir (antes `only_on_ad_pages` bloqueaba ChatGPT-User, Claude-User y Perplexity-User): con las tres categorias en Permitir, Cloudflare ya no antepone nada y se sirve solo nuestro archivo. No subir un `User-agent: *` propio: Cloudflare antepone el suyo y queda duplicado |
| `og.jpg` | Tarjeta social 1200x630, generada (ver abajo) |

**Favicon: monograma ET en Cinzel** (2026-12-03). Fondo navy cuadrado (sin
esquinas redondeadas, como el resto del sitio), `ET` en blanco y la regla bronce
del hero debajo. Hubo un monograma anterior que se saco el 2026-08-04 porque la
duena queria elegir otro; este lo reemplaza.

| Archivo | Uso |
|---|---|
| `favicon.svg` | Navegadores modernos. Las letras son **trazos**, no `<text>`: no depende de que la fuente cargue |
| `favicon.ico` | 16/32/48. **El de 16 va sin la regla bronce**: a ese tamano se volvia una mancha gris |
| `apple-touch-icon.png` | 180x180, iOS |
| `icon-512.png` | `logo` del schema en `Schema.astro` |

Los contornos de E y T salen del woff2 de Cinzel que baja el build
(`.astro/fonts/font-cinzel-400-*.woff2`, con fontTools). Despues se rasteriza con
`rsvg-convert` y el `.ico` se arma con `magick`.

**Foto de perfil de WhatsApp** (fuera del repo, en el Escritorio): `ESCRIBANÍA /
regla / TOCAGNI` en Cinzel (Escribanía en 400, Tocagni en **600**) y blanco pleno, con las dos palabras al mismo
ancho (880 de 1080). No copia el hero (Escribanía chica y al 40%): WhatsApp la
recorta en circulo y la muestra a ~49 px, y a ese tamano "Escribanía" chica no se
leia. **Revisarla siempre recortada en circulo a 49 px antes de entregar.**

#### `og.jpg` — la tarjeta social

1200x630, misma identidad que el hero: navy `#1a2940`, reglas doradas y la
**Cinzel real** (se bajo el TTF de Google Fonts, no esta instalada en el sistema).
Importa porque **WhatsApp es el canal principal del sitio** y sin `og:image` los
links compartidos salian sin tarjeta. Van tambien `og:image:width/height`, que
WhatsApp necesita para armar la preview.

Si hay que regenerarla, el comando esta en el historial del commit que la
agrego (`convert` con las dos Cinzel y las coordenadas de cada linea).

## Boton flotante de WhatsApp (removido en la rama `chatbot`)

El sitio ya no muestra el `WhatsappFab`: el launcher del chatbot ocupa esa
esquina (`fixed bottom-right`) y el propio panel ofrece la derivacion con el
link "¿Preferis hablar con una persona? WhatsApp". El componente
`WhatsappFab.astro` **sigue en el repo pero ya no se importa** (por si se quiere
volver atras). Historia del FAB, por si se repone:

- `fixed bottom-right`, `z-40`. Solo el isotipo, sin texto: el CTA "Consultar"
  ya esta en el header y repetir la palabra abarataba la pieza.
- El verde de marca (`#25D366`) es neon y rompia la paleta. Se usa
  `--color-whatsapp: #1e6b4f`, mismo matiz pero con el valor bajo del navy.
  La sombra tambien es fria (`rgb(26 41 64 / .55)`), no el gris de un FAB generico.
- Cuadrado, sin `rounded`: **en toda la pagina no hay una sola esquina redondeada.**
  (Excepcion deliberada: la "Mesa de entradas" del chatbot. Se probo a 90° el
  2026-12-04 y Ignacio pidio algo mas moderno: pildora en el lanzador, panel
  flotante `rounded-3xl`, tarjetas y campos redondeados. El resto del sitio sigue a 90°.)
- El mensaje precargado sale de `whatsappMessage` en `data/contacto.ts`.
- Chocaba con el boton "Ver en el mapa", que estaba `bottom-right` en la franja
  del mapa: **ese boton se movio a `bottom-left`.** Si se agrega otro elemento
  flotante, revisar esa esquina.

## Ortografia

El sitio usa **tildes y ñ correctas** en todo el texto visible y en los
comentarios. Antes no las tenia (`mas de 20 anos`), lo que en una web
profesional se lee como un error grave — "anos" no significa "años".
Al agregar copy nuevo, mantener la acentuacion.

## Mapa

Se usa el **endpoint legacy de Google Maps sin API key**:

```
https://maps.google.com/maps?q=-34.5537,-58.4505&z=16&hl=es&output=embed
```

Contexto de la decision:

- `/maps/embed?q=...` (primer intento, commit `12643e1`) **no existe**: ese path
  solo acepta `pb=` o su forma oficial `/maps/embed/v1/place?key=...`. Devolvia
  un iframe roto, por eso se migro a OpenStreetMap en `5d5403c`.
- La Embed API oficial es gratis y sin limite de cargas, pero requiere proyecto
  en Google Cloud + key restringida por referrer. Si el legacy deja de funcionar,
  ese es el camino de recambio.
- El legacy es un endpoint no documentado: **si el mapa aparece vacio, revisar
  esto primero.**

Detalles de implementacion:

- Es una **franja horizontal full-bleed** dentro del footer (`h-40 md:h-52`),
  fuera del `max-w-7xl`, con `border-y`.
- `pointer-events: none` + `tabindex="-1"` + `aria-hidden="true"`: el mapa es
  fijo, no se puede arrastrar ni hacer zoom. La navegacion real se ofrece con el
  boton "Ver en el mapa" que abre Google Maps en pestana nueva.
- **Sin filtro CSS.** Antes tenia `grayscale + invert(0.92) + hue-rotate`, que
  era la causa real de que el mapa se viera casi todo negro. Va a color.

## Responsive

Mobile-first: todo el layout arranca en una columna y sube en `sm`/`lg`.
Decisiones que no son obvias leyendo el markup:

- **Menu movil sin JavaScript**: `<details>`/`<summary>` nativo en
  `Header.astro`, con el panel `absolute top-full` (el `<header>` es `absolute`,
  asi que es su bloque contenedor). El `<style>` scoped oculta el marker nativo
  y alterna hamburguesa/cruz con `.menu[open]`. **No reemplazar por JS.**
- **El telefono ya no esta en el header.** La accion principal en movil es el
  launcher del chatbot (esquina inferior derecha), siempre visible; el panel del
  asistente ofrece la derivacion a WhatsApp. El boton "Consultar" aparece desde
  `sm`; abajo de eso vive dentro del menu.
- **El header no tiene wordmark**: el nombre ya esta en el `h1` del hero, justo
  debajo. Como el `<header>` es `absolute` y se va con el scroll, no hay ningun
  momento en que la marca haga falta ahi. En movil eso deja el lado izquierdo
  vacio y el hamburguesa solo a la derecha: es intencional.
- **Hover en touch**: Tailwind v4 ya envuelve sus variantes `hover:` en
  `@media (hover: hover)`, asi que el hover pegado no es un problema con
  utilidades. Si con CSS escrito a mano — hay que poner la guarda explicita.
  En `Servicios.astro` el efecto esta partido en dos:
  - `@media (hover: hover) and (pointer: fine)` → destaque al pasar el mouse.
  - `@media (hover: none)` → como no hay puntero, el estado destacado se aplica
    solo (fondo blanco, sombra, regla dorada al 100%), y donde el navegador
    soporta `animation-timeline: view()` (Chrome 115+, Safari 26+) cada tarjeta
    se revela al entrar en pantalla. Sin soporte queda el estado destacado fijo,
    nunca el apagado.
- `prefers-reduced-motion` anula `animation` y `transition` en las tarjetas.

## FAQ

Seccion `#preguntas`, entre Servicios y Contacto. Acordeon de 10 preguntas
numeradas 01-10, **sin JavaScript**: `<details>`/`<summary>` como en el menu
movil. Detalles que no se leen del markup:

- `name="faq"` en cada `<details>` lo convierte en **acordeon exclusivo** nativo
  (se cierra el anterior al abrir otro). Donde no hay soporte (Firefox < 130)
  simplemente quedan varios abiertos: degrada sin romper.
- El indicador `+`/`−` es una cruz dibujada con `::before`/`::after` sobre
  `.faq-icon`; al abrir, la barra vertical colapsa con `scaleY(0)`. **No usar
  utilidades `translate-*` de Tailwind ahi**: en v4 escriben la propiedad
  `translate`, no `transform`, y el toggle deja de funcionar.
- El `<script type="application/ld+json">` con el schema `FAQPage` se genera del
  mismo array `faqs`, asi que las respuestas del sitio y las del structured data
  no pueden desincronizarse. Es un bloque de datos, no JS ejecutable: el build
  sigue emitiendo 0 archivos `.js`.

### Las respuestas ya no son borrador

Las 10 preguntas y respuestas las **escribio la propia escribana** (Word
"PAGINA WEB", 2026-08-04). Reemplazaron por completo a las 8 de borrador que
habia antes. **No reescribirlas sin consultarla**: es contenido legal, no copy.

Lo unico que se toco fue puntuacion y ortografia: signos `¿` de apertura que
faltaban, la respuesta 09 que llegaba cortada en "segur" → "segura", tildes que
faltaban ("tramites" → "trámites"), y el imperativo de la 07 pasado a voseo
("Debes concurrir" → "Debés concurrir") para no mezclar tuteo y voseo dentro de
la misma respuesta. Mismo criterio en la bajada de la seccion.

La pregunta 05 (inmueble fuera de CABA) dice que escrituran inmuebles de
cualquier provincia y a la vez que la escritura se otorga en CABA. Leido rapido
suena contradictorio, pero es correcto y **es su redaccion**: se dejo textual.

Las respuestas son el corpus de grounding del chatbot de fase 2: por eso cada
una es autocontenida y cubre un solo tema.

## Servicios y la ficha 09

Grilla de 9 servicios (01-09) en 3 columnas. El **09, Desarrollos Inmobiliarios,
es el unico con ficha ampliada**: su tarjeta lleva un boton "Conoce mas" que
despliega el detalle. Otro `<details>`, sin JavaScript.

- **Solo el boton despliega, no la tarjeta.** El `<summary>` es clickeable por
  definicion, asi que lleva `pointer-events: none` y se le devuelve el puntero
  unicamente a `.dev-label`. No afecta al teclado: el summary sigue tomando foco
  y Enter sigue abriendo.
- **Abierta ocupa el ancho completo** (`.dev[open] { grid-column: 1 / -1 }`):
  en un tercio de columna el detalle quedaba ilegible. Como es la **ultima**
  tarjeta de la grilla, expandirse no reacomoda a ninguna otra. Si algun dia se
  agrega un servicio 10, revisar esto.
- El indicador `+`/`−` **se redefine en `Servicios.astro`**: los estilos de Astro
  son scoped, no se puede reusar el `.faq-icon` de `Faq.astro`.
- La lista "Nuestro acompanamiento comprende" va a **una sola columna a
  proposito**. En dos columnas el navegador la llena de izquierda a derecha y se
  pierde el orden del Word, que es el orden real de las etapas del proyecto.

## SEO y structured data

`Schema.astro` emite un JSON-LD con `@graph`: `WebSite`, el negocio como
`LegalService` + `ProfessionalService`, y una `Person` para Ines con el Registro
Notarial 56 como credencial.

- **Por que importa**: sin esto Google sabe que hay una pagina, pero no que
  detras hay una escribania, donde queda ni a que hora atiende. Es lo que
  alimenta el panel lateral y el paquete local del mapa, y lo que leen los
  agentes cuando alguien pregunta "escribania en Belgrano".
- `LegalService` es lo mas especifico que schema.org tiene para una notaria —
  **no existe un tipo `Notary`**. Por eso se suma `additionalType` apuntando al
  concepto en Wikidata.
- El `hasOfferCatalog` sale del mismo `data/servicios.ts` que pinta la grilla,
  **por eso los servicios se mudaron a un archivo de datos**. Mismo criterio que
  el `FAQPage`: la lista visible y la que leen los buscadores no pueden divergir.
- Es un bloque de datos, no JS ejecutable: **el build sigue emitiendo 0 `.js`**.
- No se puso `postalCode` porque nadie lo confirmo. Mejor omitirlo que inventarlo.

### Pendiente, y no es codigo

1. **Google Business Profile** — para una escribania de barrio pesa mas que todo
   el SEO on-page junto. Lo tiene que hacer Ines con su cuenta y se verifica por
   correo postal a la oficina: tarda una o dos semanas.
   Al 2026-10-10, buscar "escribania tocagni" en Maps no la encuentra. Aparece
   su **estudio anterior, "Marta S. Sengiali" (Reconquista 365)**, que ya no
   existe y que Ines quiere sacar. **Esa ficha no la controla nadie** (no fue
   reclamada), asi que el plan es: sugerir en Maps "Cerrado permanentemente"
   para la vieja y crear una ficha nueva para Libertador 6328. Reclamarla para
   mudarla no sirve: la verificacion postal iria a Reconquista 365.
2. ~~**Google Search Console**~~: hecho el 2026-12-01. Propiedad de **Dominio**
   (`escribaniatocagni.com`, cubre apex + `www` + http/https) verificada por DNS
   via Cloudflare, y `sitemap.xml` enviado. Falta Bing Webmaster Tools (se
   importa desde Search Console).
3. ~~`http://` no redirige a `https://`~~: verificado el 2026-12-01, ya da 301.

### Google Analytics

GA4 con ID **`G-DYQK2TZFFC`**, puesto el 2026-12-01 en `Layout.astro` con gtag
directo (**sin Tag Manager**: se mide una sola cosa; el contenedor `GTM-MXCB83KV`
que se creo de paso quedo vacio y sin usar). Solo se emite en el build de
produccion y no en el 404. `gtag` queda en `window` para mandar eventos desde
otros scripts. La cuenta de Analytics y la de Search Console son del
desarrollador: **falta sumar a Ines como administradora/propietaria** en las dos.

Verificado el 2026-12-01: Google responde `204` a los `g/collect` y la visita se
ve en Tiempo real. Para auditarlo sin navegador propio (sin bloqueadores):
`chromium --headless=new --log-net-log=net.json --virtual-time-budget=15000
--dump-dom https://escribaniatocagni.com/` y buscar `g/collect` en `net.json`.

### Auditoria SEO del 2026-12-01

Informe, plan por fases y datos en `docs/auditoria-seo-2026-12-01/`. Puntaje 75/100
(rendimiento estimado, sin medir). Lo mas importante, en orden: ficha de Business
Profile, Search Console + Bing, nombrar el barrio en el texto visible (hoy solo esta en
title/meta/schema) y paginas por servicio (contenido de Ines). Los arreglos tecnicos
chicos (h1 con `opacity: 0`, 404 propio, `_headers`, fuentes autoalojadas) estan
listados en la Fase 2 del plan. **Fase 2 hecha en codigo el 2026-12-01** (h1 con
`opacity: 0.01`, 404, `_headers`, fuentes autoalojadas, retrato AVIF/WebP, robots,
`lastmod` del sitemap = ultimo commit que toco la landing, calculado en
`astro.config.mjs`). Falta solo el redirect `www` → apex, que es una regla en el
panel de Cloudflare.

### Paginas por tramite (plan del 2026-12-03)

`docs/auditoria-seo-2026-12-03-tramites/`: indice `/tramites` + 13 paginas de tramite en
5 temas, en 3 olas (la 1: certificacion de firmas, compraventa, vender inmueble heredado,
viaje de menores). **Una pagina por tramite, no por pregunta** (las preguntas van como `H2`
+ `FAQPage` dentro), **sin paginas por barrio** (doorway). El contenido no lo revisa Ines (ver abajo); la
implementacion va con `src/data/tramites.ts` como fuente unica.

**Implementado el 2026-12-03, ola 1 publicada. Olas 2 y 3 el 2026-12-04** (donacion, poderes, autorizacion para conducir, apostilla, sociedades; testamento, actas, proteccion de la vivienda, fideicomisos). Las 13 paginas del plan estan hechas. Objetivo: que Google muestre que la
escribania hace esos tramites, no armar una guia legal.

- **Ines no va a revisar estas paginas** (decidido el 2026-12-03). Por eso el texto es
  prudente a proposito: sin precios, sin plazos en dias y sin requisitos que no esten
  respaldados (sus FAQ o el Colegio de Escribanos). Lo que depende del caso deriva a
  WhatsApp con presupuesto, como su FAQ 04. **Mantener ese criterio en las olas 2 y 3.**
- Las preguntas que ya estan en las FAQ se referencian `{ faq: '07' }` y salen
  textuales; no duplicar el texto.
- Si queda un `pendiente` en `tramites.ts`, **el build falla**: nunca sale texto a
  medio escribir.
- URLs con barra final (`/tramites/x/`): Cloudflare sirve `x/index.html` y redirige
  la forma sin barra. Canonical, sitemap y enlaces usan todos la forma con barra.
- Los enlaces del Header pasaron a `/#seccion` (antes `#seccion`) para que funcionen
  desde las paginas de tramite.

## Chatbot

Asistente de soporte flotante que responde con la informacion del sitio. **En produccion**
(confirmado el 2026-10-10: el sitio sirve el widget y el secret esta cargado).

### Arquitectura

- Proveedor: **Workers AI** (desde el 2026-12-03) via AI SDK v7 (`ai` + `@ai-sdk/react`
  + `workers-ai-provider`), con el binding `AI` de `wrangler.jsonc`. Modelo:
  **`@cf/deepseek-ai/deepseek-v4.1-flash-1017`** (solo plan Workers Paid).
- Antes llamaba a la API de DeepSeek directo con `DEEPSEEK_API_KEY`. El 2026-12-03
  el bot respondia "No pudimos responder en este momento" porque DeepSeek devolvia
  error en cada pedido; se paso a Workers AI para no depender de una cuenta y una
  key externas. El secret viejo puede quedar cargado: ya no se lee.
- `reasoning_effort: 'none'` apaga el razonamiento. `null` (lo unico que aceptan
  los tipos del provider) **no alcanza**: el modelo seguia emitiendo
  `reasoning-delta`. Por eso hay un cast.
- El sitio sigue **pre-renderizado**: se agrego el adapter de Cloudflare y la
  unica ruta on-demand es `/api/chat` (`export const prerender = false`). No se
  paso a `output: "server"`.
- El `wrangler.jsonc` ahora lleva `main: "@astrojs/cloudflare/entrypoints/server"`
  y **ya no tiene el bloque `assets`**: lo genera el build. Despues de tocar
  `wrangler.jsonc` hay que **rebuildear** (el deploy lee `dist/server/wrangler.json`).

### Archivos

| Archivo | Rol |
|---|---|
| `src/data/faqs.ts` | Las 10 FAQ (fuente unica: acordeon + JSON-LD + corpus del bot) |
| `src/data/agente.ts` | `buildSystemPrompt()`: arma el prompt desde `servicios`, `faqs` y `contacto` |
| `src/pages/api/chat.ts` | Endpoint: `streamText` con Workers AI, topes de historial y largo |
| `src/components/ChatWidget.tsx` | Isla React: launcher cuadrado + panel, con `useChat` |

El corpus **no se escribe a mano**: sale de los mismos archivos que pintan la
pagina, asi que el bot no puede decir algo que la web no diga.

**Excepcion: `src/data/conocimiento.ts`** (2026-12-09). Conocimiento de fondo que
no esta en el sitio, sacado de los PDF que dejo la escribania (Ley 404, cuadro de
magnitudes, arancel y valores del Colegio): quien elige al escribano, actas,
copias, registro de testamentos, conceptos de lo que se paga, UIF. **Sin montos**:
los numeros vencen y son la fase 3 (`estimar_costo`). Cada tema cita su fuente.

### Binding

- No hay secret: el modelo corre en la cuenta de Cloudflare. Sin el binding `AI`
  el endpoint devuelve 500 con un mensaje explicito (no queda mudo).
- En `astro dev` el binding tambien va contra Cloudflare: **consume y factura**.
- El endpoint lee `env` de `import { env } from 'cloudflare:workers'` (no
  `Astro.locals.runtime.env`, removido en Astro 6).

### Dev

El dev server del adapter corre en `workerd`. Si lo levanta un agente hay que
saltear el logger JSON: `ASTRO_DEV_BACKGROUND=1 pnpm dev`. Los scripts `dev`,
`build` y `preview` corren `wrangler types` primero (genera
`worker-configuration.d.ts`, gitignored).

Referencia: skills `ai-sdk-chatbot-grounded` y `asistente-workers-ai-directivas` en brain-data.

### Pendiente

- ~~Rate limiting sobre `/api/chat`~~: hecho el 2026-10-23 con el binding `LIMITE_CHAT` (15 mensajes por minuto por IP, `wrangler.jsonc`). Falta verificarlo en produccion despues del deploy.
- Evaluar `session: false` para no provisionar el KV que el adapter crea solo.

## Asistente secretaria y panel `/admin` (desde el 2026-12-04)

Plan y decisiones: `docs/asistente-secretaria/PLAN.md`. Fase 1 (seguimiento de
consultas) publicada; **fase 2 (archivos en R2, enlace personal, tarea diaria)
publicada el 2026-12-09** (migracion `0003` aplicada en remoto, bucket R2 creado,
cron activo). Fase 3
(alicuotas y estimacion) pendiente. Las alicuotas las carga la escribania (plantilla
`docs/asistente-secretaria/alicuotas-plantilla.csv`): **no inventarlas**.

- **D1 `escribania-tocagni`** (binding `DB`, migraciones en `migrations/`):
  `conversaciones` (todas, anonimas incluidas), `consultas` (las que dejaron
  datos), `ingresos_fallidos`, `auditoria`. En produccion hay que aplicar las
  migraciones con `wrangler d1 migrations apply escribania-tocagni --remote`.
- **Cada conversacion se guarda** (`/api/chat`, `onEnd` + `waitUntil`) con un id
  por pestana que genera el widget, y se **clasifica por tramite** con una segunda
  llamada chica al modelo (al 1er mensaje y al 3o y 6o). Los slugs son los de
  `tramites.ts` + `otro`.
- **Tool `ofrecer_registro`**: cuando hay interes real el modelo la llama y el
  widget dibuja `FormularioConsulta.tsx`. Nombre y contacto van directo a
  `/api/consulta`, **nunca pasan por el modelo**. Pide consentimiento (casilla) y
  enlaza `/privacidad` (aprobada el 2026-12-09).
- **Login del panel: contrasena compartida**, no Cloudflare Access (decidido con
  Ignacio). Secrets `ADMIN_PASSWORD` y `SESION_SECRET` (`wrangler secret put`;
  en local van en `.dev.vars`). Cookie HMAC de 30 dias. Freno: 5 fallos por IP
  en 15 min y 30 en total por hora (`src/lib/sesion.ts`). **La contrasena no se
  escribe en el repo.**
- `src/middleware.ts` protege `/admin/*` y `/api/admin/*` (salvo el ingreso) y
  les pone `noindex` + `no-store`.
- **UI "Mesa de entradas"** (2026-12-04): el widget no se presenta como chatbot
  sino como la recepcion de la escribania. Lanzador (rediseñado el 2026-12-09): pildora de dos lineas, arriba
  "Mesa de entradas" con el estado (punto verde, "abierto ahora") y abajo la accion
  segun el contexto ("Consultas y turnos", "Consultar sobre X" en
  la pagina de un tramite, "Continuar tu consulta" con historial), mas flecha bronce, panel flotante redondeado en escritorio y pantalla completa en el celular,
  entradas por intencion (01-04), estado abierto/cerrado segun la hora de Buenos
  Aires (`src/lib/horario.ts`, sin feriados) y **constancia con numero de consulta**
  (`consultas.numero`, correlativo). Dice "asistente virtual" (era "automatico" hasta el 2026-12-09, sonaba robotico): no hacerlo pasar
  por una persona. Cinzel NO se usa aca (es solo la marca).
- **Aviso por mail** de cada consulta nueva a `administracion@` y, desde el
  2026-12-09, tambien a `escribaniatocagni@gmail.com` (`DESTINOS` en `src/lib/notificar.ts`), desde `avisos@escribaniatocagni.com` con Cloudflare
  Email Sending (binding `EMAIL`). El dominio ya estaba dado de alta: registros
  de `cf-bounce.escribaniatocagni.com`. Si el mail falla, la consulta igual se
  guarda y queda una fila `aviso_fallido` en `auditoria`.
- **Burbuja "asistente completo"** (2026-12-09): la conversacion se guarda en
  `sessionStorage` y sigue al cambiar de pagina (el lanzador pasa a "Continuar
  consulta"; "Nueva consulta" la reinicia con otro id). Saludo propio que dice
  "asistente automatico"; en una pagina de tramite el saludo, la 1ra entrada y el
  prompt (`contextoDePagina` en `/api/chat`) saben de que tramite se trata.
  Respuestas con formato minimo (`TextoAsistente.tsx`: links, negrita, listas,
  sin HTML crudo; los links del sitio muestran el nombre de la pagina y abren en
  la misma pestana). Puntos de "escribiendo", boton Reintentar, entrada "Ya tengo
  una consulta". El formulario se ofrece cuando la persona pide avanzar, no ante
  preguntas informativas (descripcion de la tool + `PROMPT_REGISTRO`).
- **Enlace personal** `/consulta/<clave>/`: la persona sube documentacion y ve el
  estado. La clave es la unica credencial (el numero es correlativo): esa pagina
  no lleva Analytics, va `no-store` y `no-referrer`. Archivos validados por los
  bytes, en R2 privado (binding `ARCHIVOS`), descarga solo desde el panel.
- **`main` es `src/worker.ts`**, no el entrypoint del adapter: reusa su `fetch`
  (`@astrojs/cloudflare/handler`) y suma `scheduled` (cron de lunes a viernes 9 hs:
  borra archivos vencidos y manda el resumen de pendientes).
- **Cuestionario por tramite** (2026-12-09, pedido de Ines: un paso intermedio
  entre registrar la consulta y mandar archivos). Preguntas en
  `src/data/cuestionarios.ts` (si/no, opciones o texto, obligatorias,
  dependientes de otra con `si`), validacion en `src/lib/cuestionario.ts`. En el
  chat las preguntas van **antes del nombre y el contacto, en la misma tarjeta
  "Registrar consulta" y en un solo envio** (pedido de Ines: primero las
  preguntas, despues los datos). Hay cuestionario de compraventa (precio,
  jurisdiccion, unica propiedad si es fuera de CABA) y de actas (tipo de acta).
  Si una consulta entra sin respuestas, se responden en
  `/consulta/<clave>/` (sin JS: las dependientes se muestran con `:has()`);
  ahi **no se ofrece subir archivos hasta responder**, salvo que la consulta
  este en "esperando documentacion". Respuestas en `consultas.cuestionario`
  (migracion `0004`, JSON con el texto de cada pregunta), visibles en el panel
  y avisadas por mail. **Nunca pasan por el modelo.** `borrador: true` = se ve
  en dev, no en produccion: sacarlo cuando el texto sea el de Ines.
  **Antes del deploy aplicar `0004` en remoto**: la pagina del enlace lee la
  columna nueva y sin ella falla.
- Plazo de guardado de archivos: **6 meses** (`RETENCION_MESES`), aprobado el
  2026-12-09 con `/privacidad`, que lo toma de esa constante.
- Para matar el dev server no usar `pkill -f` con un patron amplio: mata la propia
  shell del agente. Buscar el pid por puerto (`ss -ltnp | grep :4329`).

## Panel interno anterior: borrado el 2026-12-01

Hubo un entorno interno (turnos, vencimientos, expedientes, asistente con Workers AI,
D1, R2, Access, mail). Se saco de produccion y de Cloudflare, y el 2026-12-01 se
borro del repo: **el sitio es solo la landing con su chatbot**. El codigo completo
quedo en la rama local `panel` (commit `b11ddca`). Con el se fueron el paso
"chat -> ficha -> mail" (`ofrecer_registro`, `FormularioConsulta.tsx`,
`/api/consulta`): el chatbot deriva a WhatsApp y mail, como antes del panel.

## Desarrollo

```bash
pnpm dev --background   # dev server en background
pnpm dev status         # verificar estado
pnpm dev logs           # ver logs
pnpm dev stop           # detener
```
