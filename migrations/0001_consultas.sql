-- Asistente secretaria, fase 1: seguimiento de consultas.
-- Ver docs/asistente-secretaria/PLAN.md. Fechas en ISO 8601 (texto UTC); ids uuid.

-- Toda conversación del chat, anónima o no. Sirve para medir: qué trámites se
-- consultan, desde qué página y cuántas terminan en una consulta identificada.
CREATE TABLE conversaciones (
  id          TEXT PRIMARY KEY,          -- lo genera el widget, uno por pestaña
  creada      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  actualizada TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  pagina      TEXT,                      -- ruta donde se abrió el chat
  tramite     TEXT,                      -- slug de data/tramites.ts u 'otro'
  mensajes    INTEGER NOT NULL DEFAULT 0, -- mensajes de la persona
  transcript  TEXT,                      -- JSON [{rol, texto}], solo texto
  consulta_id TEXT
);
CREATE INDEX conversaciones_creada ON conversaciones (creada);

-- Consultas identificadas: la persona dejó nombre y contacto en el formulario.
CREATE TABLE consultas (
  id              TEXT PRIMARY KEY,
  creada          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  nombre          TEXT NOT NULL,
  contacto        TEXT NOT NULL,
  tramite         TEXT,
  urgencia        TEXT NOT NULL DEFAULT 'normal' CHECK (urgencia IN ('baja', 'normal', 'alta')),
  estado          TEXT NOT NULL DEFAULT 'nueva'
                    CHECK (estado IN ('nueva', 'en_curso', 'esperando_documentacion', 'cerrada')),
  resumen         TEXT,
  nota            TEXT,                  -- nota interna de la escribanía
  conversacion_id TEXT
);
CREATE INDEX consultas_estado ON consultas (estado, creada);

-- Intentos fallidos de ingreso al panel, para frenar a quien prueba contraseñas.
CREATE TABLE ingresos_fallidos (
  ip     TEXT NOT NULL,
  cuando TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX ingresos_fallidos_cuando ON ingresos_fallidos (cuando);

-- Qué pasó y cuándo. Solo se agrega, nunca se edita.
CREATE TABLE auditoria (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  cuando  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  actor   TEXT NOT NULL,
  accion  TEXT NOT NULL,
  ref     TEXT,
  detalle TEXT
);
