# Auditoría SEO — escribaniatocagni.com

**Fecha**: 2026-12-01 · **URL**: https://escribaniatocagni.com/ · **Tipo de negocio**: servicio local con oficina (escribanía, CABA)

**Puntaje SEO: 75/100** (estimado; Rendimiento no se pudo medir, ver abajo)

| Categoría | Peso | Puntaje | Comentario corto |
|---|---|---|---|
| SEO técnico | 22% | 82 | Base sólida; faltan cabeceras de seguridad y un 404 propio |
| Calidad de contenido | 23% | 65 | Bien escrito y con autoría real, pero todo en una página y sin el barrio en el texto |
| On-page | 20% | 68 | Title y description buenos; el cuerpo no repite las palabras que buscan |
| Schema | 10% | 85 | Completo y generado de las mismas fuentes que la página |
| Rendimiento (CWV) | 10% | ~75 | **Estimado desde el código**, sin medir (PSI sin cupo, Lighthouse local bloqueado) |
| Preparación para buscadores con IA | 10% | 80 | llms.txt, llms-full.txt, FAQ autocontenidas, bots de búsqueda habilitados |
| Imágenes | 5% | 80 | Alt y dimensiones bien; el retrato pesa más de lo necesario |

> El puntaje mide la página. **La palanca más grande está afuera de la página**: la ficha
> de Google Business Profile. Una escribanía de barrio se busca en Maps, y hoy ahí aparece
> el estudio anterior (ver C1).

---

## Lo que ya está bien

- HTML estático, `lang="es-AR"`, un solo `h1`, jerarquía h2/h3 ordenada.
- `title` (56 caracteres) y `meta description` (140) con rubro + barrios + servicios + CTA.
- Canonical absoluto, `robots` con `max-image-preview:large`, Open Graph y Twitter con
  `og:image` 1200x630 y sus dimensiones (WhatsApp arma la tarjeta).
- **`http://` ya redirige a `https://` (301).** Estaba anotado como pendiente en `CLAUDE.md`:
  está hecho.
- `sitemap.xml` válido y declarado en `robots.txt`. Las URLs inexistentes devuelven 404 de verdad.
- JSON-LD con `@graph`: `WebSite`, `LegalService`+`ProfessionalService` (dirección, geo,
  horario, `areaServed` Belgrano/Núñez, catálogo de los 9 servicios) y `Person` con el
  Registro Notarial Nº 56 como credencial.
- E-E-A-T visible: nombre y foto de la titular, registro notarial, años de trayectoria,
  10 respuestas escritas por la escribana. Para un tema jurídico (YMYL) es lo que más pesa.
- `llms.txt` y `llms-full.txt` generados de los mismos datos que el sitio.
- `robots.txt` (gestionado por Cloudflare) bloquea bots de **entrenamiento** (GPTBot,
  ClaudeBot, Google-Extended…) pero deja pasar a los de **búsqueda** (Googlebot, Bingbot,
  OAI-SearchBot, PerplexityBot). Es la combinación razonable: no afecta Google ni AI Overviews.
- Poco JS: solo la isla del chat (42 KB, `client:idle`). Imágenes con `width`/`height` y `loading="lazy"`.

---

## Hallazgos

### Críticos

**C1. Sin ficha propia en Google Maps / Business Profile.**
Al 2026-10-10 buscar el nombre en Maps mostraba el estudio anterior (Marta S. Sengiali,
Reconquista 365). Para "escribanía en Belgrano/Núñez" Google arma el paquete local de 3
resultados desde Business Profile, no desde la web. Sin ficha, el sitio compite solo por
los resultados orgánicos de abajo.
→ Ines crea la ficha de Libertador 6328 (verificación por correo postal, 1-2 semanas),
categoría principal "Escribano/Notaría", horario, teléfono, el sitio como web; sugerir
"Cerrado permanentemente" en la ficha vieja. Plan completo en `CLAUDE.md` → "Pendiente, y no es código".
**Cómo saber si falló**: a 30 días de verificada, buscar "escribanía tocagni" en Maps y que no aparezca.

### Altos

**A1. El nombre de la escribanía no devuelve el sitio en buscadores.**
Una búsqueda exacta de "Escribanía Tocagni" (índice web de EE. UU., no Google Argentina)
no trajo el sitio ni ninguna mención. Puede ser solo ese índice, pero es coherente con un
dominio nuevo sin Search Console ni enlaces entrantes.
→ Dar de alta la propiedad en **Google Search Console** (verificación por DNS, que está en
Cloudflare), enviar `sitemap.xml` y pedir la indexación de `/`. Lo mismo en **Bing Webmaster
Tools** (alimenta a ChatGPT y Copilot). Requiere la cuenta de Google de Ines o de Ignacio.
**Cómo saber si falló**: Search Console → Páginas, a las 2 semanas `/` sigue "Descubierta, sin indexar".

**A2. El texto visible nunca dice "Belgrano" ni "Núñez".**
Los barrios están en el `title`, la description y el schema, pero no en el cuerpo: la
dirección se muestra como "Av. del Libertador 6328, piso 5º of. 501 - C.A.B.A." y ningún
párrafo nombra la zona. Google usa el texto visible para confirmar la relevancia local.
→ El cambio mínimo, sin tocar prosa escrita por Ines: sumar el barrio al **dato** de la
dirección (`… of. 501 - Núñez, C.A.B.A.`) y una línea en el bloque de contacto
("Atendemos en Belgrano y Núñez"). Cualquier cambio en los textos de Quiénes Somos o el hero,
**consultarlo con ella**. El barrio que se muestre tiene que coincidir con el de la ficha
de Google (C1): hoy `agente.ts` y `llms.txt` dicen Núñez.

**A3. Una sola URL para nueve servicios.**
Cada servicio tiene una línea de descripción. Búsquedas como "certificar firma Belgrano",
"autorización de viaje para menores escribano" o "escribano sucesión CABA" tienen intención
propia y las ganan páginas dedicadas a ese trámite. Hoy no hay ninguna URL que pueda
posicionar para eso.
→ Páginas por servicio (`/servicios/certificaciones`, etc.), empezando por las 3 de mayor
demanda (certificación de firmas, compraventa, sucesiones), con requisitos, plazos y una
pregunta frecuente. **El contenido lo tiene que escribir o validar Ines** (es contenido legal,
mismo criterio que las FAQ); las listas de documentos de `src/data/expediente.ts` pueden ser
el punto de partida para charlarlo. `sitemap.xml.ts` ya está preparado para sumar URLs.
No hace falta llegar a 9 de una: 3 buenas valen más que 9 flacas.

### Medios

**M1. Fuentes de Google Fonts bloqueando el render.** Tres familias (Cinzel, Inter,
Playfair; 8 pesos) desde `fonts.googleapis.com`: una hoja de estilos externa que bloquea el
primer pintado más una segunda conexión a `fonts.gstatic.com`. → Autoalojarlas (Fontsource
o la API de fuentes de Astro) con subset latino y `preload` solo de la Cinzel del `h1`.

**M2. El `h1` aparece con 300 ms de demora y 0,9 s de animación.** `.hero-reveal` arranca en
`opacity: 0`; Chrome no cuenta un elemento invisible como LCP, así que el LCP se corre hasta
que termina de aparecer. → Arrancar la animación desde `opacity: 0.01` o animar solo
`transform` en el `h1` (mismo efecto visual y el LCP se registra al primer pintado).
Ya respeta `prefers-reduced-motion`.

**M3. Sin favicon.** Fue una decisión (esperando que Ines elija), pero en resultados de
Google en celular se ve el ícono genérico al lado del nombre, y el schema queda sin `logo`.
→ Recordarle la elección; reponerlo según `CLAUDE.md` → "Assets".

**M4. Sin cabeceras de seguridad.** No hay `Strict-Transport-Security`,
`X-Content-Type-Options`, `Referrer-Policy` ni `X-Frame-Options`/CSP. No mueven el ranking
directamente, pero bajan la nota de "Buenas prácticas" y HSTS cierra la ventana de
`http://` antes del 301. → Archivo `public/_headers` (Workers Static Assets lo respeta) o
cabeceras desde el middleware.

**M5. Página 404 genérica de Astro, en inglés** (`<html lang="en">`, "404: Not Found").
→ `src/pages/404.astro` con el layout del sitio y enlaces a servicios, WhatsApp y el inicio.

### Bajos

- **B1.** `www` sirve el mismo HTML con 200. El canonical lo resuelve, pero un 301 de `www`
  al dominio sin `www` (Redirect Rule en Cloudflare) concentra señales y evita que alguien
  enlace la versión con `www`.
- **B2.** `sitemap.xml` usa la fecha del build como `lastmod`: cada deploy del panel la
  cambia aunque la landing no cambie. Google deja de creerle a un `lastmod` que siempre
  cambia. → Usar la fecha del último commit que tocó la landing, o sacar `lastmod`.
- **B3.** `escribana.jpg` pesa 112 KB en JPEG. En AVIF/WebP con `<Picture>` de `astro:assets`
  quedaría en ~35-45 KB. Está en `lazy`, así que no afecta el LCP.
- **B4.** Schema: faltan `postalCode` (no inventarlo: confirmarlo con Ines) y `sameAs`.
  Cuando exista la ficha de Google, sumar su URL a `sameAs`; idem el perfil en el directorio
  del Colegio de Escribanos si lo hay.
- **B5.** `robots.txt` termina con dos grupos `User-agent: *` (el de Cloudflare y el propio
  de `public/robots.txt`). Google los une sin problema; queda ruido.
- **B6.** Los únicos enlaces internos son anclas (`#servicios`, etc.). Con páginas por
  servicio (A3), enlazarlas desde la grilla y desde las FAQ relacionadas.

### Informativos

- **I1.** `FAQPage`: Google dejó de mostrar resultados enriquecidos de FAQ para todos los
  sitios el 2026-05-07. No sacarlo (es barato y lo generan los mismos datos), pero no
  esperar estrellas ni desplegables en Google.
- **I2.** Contenido: ~1.040 palabras visibles. Para una landing local está bien; la
  profundidad tiene que venir de A3, no de alargar esta página.

---

## Rendimiento: lo que falta medir

PageSpeed Insights sin API key no tenía cupo y el Lighthouse local quedó bloqueado por
permisos en esta sesión. Para completarlo:

```bash
CHROME_PATH=/usr/bin/chromium pnpm dlx lighthouse@12 https://escribaniatocagni.com/ \
  --chrome-flags="--headless=new" --output=html --output-path=docs/auditoria-seo-2026-12-01/lighthouse-mobile.html
```

Lo esperable por el código: CLS ~0 (dimensiones en imágenes, animaciones con `transform`),
INP bueno (casi sin JS), LCP afectado por M1 y M2. Datos reales de usuarios (CrUX) no va a
haber hasta que el sitio tenga tráfico.

## Fuera de SEO, visto de paso

- **Resuelto el mismo día:** el panel se había sacado de Cloudflare a propósito, y se
  borró también del repo (queda en la rama local `panel`). Nota original:
- **Producción va atrás de `master`.** `/admin` y `/api/admin/*` dan 404 en los dos
  dominios: el panel no está deployado. Tampoco aparece el login de Cloudflare Access en
  esas rutas, que debería interceptar antes de llegar al Worker. **Revisar que la app de
  Access esté activa antes del deploy del panel** (el middleware falla cerrado igual, pero
  Access es la primera puerta).

## Método

Una sola URL indexable, analizada desde el HTML de producción, el código del repo y
cabeceras HTTP (`curl`). Búsqueda web de la marca y la zona para presencia externa. Sin
Search Console, CrUX ni backlinks (no hay credenciales configuradas). Plan priorizado en
[`PLAN-DE-ACCION.md`](PLAN-DE-ACCION.md); datos estructurados del informe en `audit-data.json`.
