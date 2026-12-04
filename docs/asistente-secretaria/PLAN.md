# Asistente secretaria — plan

**Fecha**: 2026-12-04 · **Base**: el chatbot actual (`/api/chat`, `ChatWidget.tsx`) +
lo que sirve de la rama `panel` (`b11ddca`).

## Objetivo

Que ninguna consulta se pierda ni quede sin clasificar. Hoy el chat responde y
deriva a WhatsApp, pero no queda registro: no se sabe cuántas consultas hubo, de qué
trámite ni quién las hizo.

## Decisiones (2026-12-04, con Ignacio)

| Tema | Decisión |
|---|---|
| Dónde se ven las consultas | Panel privado `/admin` (Cloudflare Access) **y** un mail a `administracion@` por consulta nueva |
| Cuándo se piden los datos | Cuando hay interés real: presupuesto, turno o mandar documentos. Charla libre antes |
| Alícuotas | El asistente da una **estimación orientativa**, con aclaración. Cambia el criterio de "sin precios" solo en el chat, no en las páginas |
| Archivos | Solo después de dejar los datos. Privados en R2, visibles solo en el panel, con aviso de privacidad y borrado automático |

## Principios

- **El modelo no hace cuentas.** La estimación la calcula código a partir de la tabla
  de alícuotas; el modelo solo pide los datos (monto, jurisdicción) y presenta el
  resultado.
- **Los datos personales no pasan por el modelo.** Nombre, contacto y archivos van por
  un formulario a `/api/consulta`, como en la rama `panel`.
- **Todo se registra, aunque sea anónimo.** Cada conversación se guarda clasificada por
  trámite. Las anónimas sirven para medir; las identificadas se vuelven consultas.

## Fases

### Fase 1 · Seguimiento de consultas

- D1: `conversaciones` (todas, anónimas incluidas: trámite detectado, página de origen,
  cantidad de mensajes), `consultas` (las identificadas: nombre, contacto, trámite,
  estado, resumen) y `auditoria`.
- El asistente clasifica cada conversación por trámite (los 13 slugs de `tramites.ts` +
  "otro") y, cuando hay interés, muestra el formulario de datos.
- Mail a `administracion@` con Cloudflare Email Sending.
- `/admin/consultas`: lista filtrable por trámite y estado, detalle con la conversación,
  y un tablero simple: consultas por trámite y por semana, anónimas contra identificadas.

### Fase 2 · Archivos

- Adjuntar PDF, JPG o PNG (hasta 10 MB, hasta 5 por consulta) desde el chat, una vez
  identificada la consulta. R2 privado; se descargan solo desde el panel.
- Borrado automático a los N meses (cron). **N lo define Inés.**
- Página `/privacidad` (Ley 25.326) y casilla de consentimiento. **El texto lo aprueba Inés.**

### Fase 3 · Alícuotas y estimación

- Tabla de alícuotas por trámite (ver `alicuotas-plantilla.csv`), con fecha de vigencia.
- Herramienta `estimar_costo`: el modelo junta los datos, el código calcula y devuelve
  el desglose, siempre con "estimación orientativa; el presupuesto final lo da la
  escribanía". Si falta un dato o la alícuota está vencida, no estima y deriva.
- Las alícuotas se editan desde el panel, sin deploy.

## Lo que necesitamos de la escribanía

1. **Alícuotas**: completar `alicuotas-plantilla.csv` (o pasarlas como quieran y las cargo).
2. **Mails** de quienes van a entrar al panel.
3. **Cuánto tiempo** se guardan los archivos y las consultas.
4. **Aprobar** el texto de privacidad que redactemos.

## Recursos de Cloudflare a crear

- D1 `escribania-tocagni`: **creada** el 2026-12-04, migraciones aplicadas.
- Email Sending para `escribaniatocagni.com`: **ya estaba** (registros de `cf-bounce`).
- Login del panel: contraseña compartida (secrets `ADMIN_PASSWORD` y `SESION_SECRET`),
  en vez de Cloudflare Access. Decidido con Ignacio.
- R2 `escribania-tocagni-docs`: falta, es de la fase 2.

## Estado al 2026-12-04

**Fase 1 publicada** (seguimiento de consultas, panel `/admin`, aviso por mail,
UI "Mesa de entradas" con constancia numerada). `/privacidad/` sigue siendo
borrador hasta que Inés la apruebe.

### Para el fin de semana (decidido con Ignacio) — hecho el 2026-12-04, rama `consultas`

4. **Responder rápido desde el panel**: el botón de WhatsApp de cada consulta
   abre el chat con un mensaje ya escrito ("Hola Juan, te escribimos de
   Escribanía Tocagni por tu consulta Nº 0042 sobre…"). **Hecho**; el botón de
   Mail abre con asunto y el mismo texto.
5. **Buscador en el panel**: por nombre, teléfono o número de consulta. **Hecho**:
   el teléfono se compara por los últimos 8 dígitos (da igual si se escribe con
   +54 9 o sin), y al buscar se incluyen las cerradas.
6. **Conversión en GA4**: un evento `consulta_registrada` (con el trámite) al
   enviar el formulario, para ver qué páginas y búsquedas traen consultas.
   **Hecho en código.** Falta marcarlo como *evento clave* en GA4 (Administrar →
   Eventos clave) una vez que aparezca el primero, y registrar `tramite` como
   dimensión personalizada para poder cortar por trámite.

### Después

- Fase 2 (archivos) y fase 3 (alícuotas: esperando la planilla de la escribanía).
- Ficha del trámite dentro del chat (qué traer, link a la página).
- Recordatorio si una consulta sigue "Nueva" más de 24 h hábiles; resumen diario.
- Marcar conversaciones donde el asistente no supo responder.
- Borrado automático pasado un plazo (lo define Inés) y exportar a Excel.
- Turnos con Google Calendar; un usuario por persona en el panel.
