# Plan de acción SEO — 2026-12-01

Detalle de cada punto en [`INFORME.md`](INFORME.md). "Quién" separa lo que es código de
lo que tiene que hacer o aprobar Ines.

## Fase 1 — Esta semana (sin esto, lo demás rinde poco)

| # | Acción | Quién | Desbloquea | Señal de que funcionó |
|---|---|---|---|---|
| C1 | Crear ficha de Google Business Profile (Libertador 6328) y marcar la de Reconquista 365 como cerrada | Ines (con ayuda) | B4, reseñas, paquete local | Ficha verificada; aparece al buscar el nombre en Maps |
| A1 | Search Console + Bing Webmaster: verificar por DNS, enviar sitemap, pedir indexación | Ignacio | Medir todo lo demás | `/` "Indexada" en Search Console |
| A2 | Barrio en el dato de la dirección y una línea de zona en Contacto | Código (confirmar barrio con Ines) | Coherencia con la ficha (C1) | El texto visible dice "Núñez"/"Belgrano" |

## Fase 2 — Semanas 2-3 (código, sin depender de nadie)

**Hecha el 2026-12-01**, salvo B1 (regla en el panel de Cloudflare) y la medición con Lighthouse.

| # | Acción | Esfuerzo |
|---|---|---|
| M2 | `h1` del hero sin arrancar en `opacity: 0` | 10 min |
| M5 | `404.astro` propio, en castellano, con el layout | 30 min |
| M4 | `public/_headers` con HSTS, `nosniff`, `Referrer-Policy`, `frame-ancestors` | 20 min |
| M1 | Autoalojar las tres fuentes, subset latino, `preload` de Cinzel | 1 h |
| B2 | `lastmod` del sitemap desde el último commit de la landing | 15 min |
| B3 | Retrato con `<Picture>` (AVIF/WebP) | 20 min |
| B1 | Redirect Rule `www` → apex (panel de Cloudflare) | 5 min |
| — | Medir con Lighthouse antes y después (comando en el informe) | 5 min |

## Fase 3 — Mes 2 (contenido, lo escribe o valida Ines)

| # | Acción |
|---|---|
| A3 | 3 páginas de servicio: certificación de firmas, compraventa, sucesiones (requisitos, plazos, FAQ propia). Sumarlas a `sitemap.xml.ts` y enlazarlas desde la grilla (B6) |
| M3 | Favicon: que Ines elija; reponer ícono y `logo` en el schema |
| B4 | `postalCode` confirmado y `sameAs` con la ficha de Google |
| — | Pedir las primeras reseñas en Google a clientes recientes (después de C1) |

## Fase 4 — Seguimiento

- Search Console mensual: consultas con "escribanía" + barrio, impresiones y posición.
- Business Profile: llamadas, clics a la web y "cómo llegar".
- Repetir esta auditoría después de la Fase 3.
