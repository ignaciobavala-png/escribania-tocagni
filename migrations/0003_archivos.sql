-- Asistente secretaria, fase 2: documentación adjunta (docs/asistente-secretaria/PLAN.md).

-- Clave secreta de cada consulta: arma el enlace /consulta/<clave>/ con el que la
-- persona vuelve a mandar documentos y ver cómo va. El número es correlativo y
-- se adivina; la clave no. Las consultas anteriores no tienen: se les genera
-- una desde el panel al pedirles documentación.
ALTER TABLE consultas ADD COLUMN clave TEXT;
CREATE UNIQUE INDEX consultas_clave ON consultas (clave);

-- Archivos subidos a R2 (bucket ARCHIVOS). La fila sobrevive al borrado del
-- objeto (`borrado` con fecha) para que el panel muestre qué hubo.
CREATE TABLE archivos (
  id          TEXT PRIMARY KEY,
  consulta_id TEXT NOT NULL,
  subido      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  nombre      TEXT NOT NULL,           -- nombre original, solo para mostrar
  tipo        TEXT NOT NULL,           -- application/pdf, image/jpeg, image/png
  tamano      INTEGER NOT NULL,        -- bytes
  r2_clave    TEXT NOT NULL,           -- consultas/<consulta_id>/<id>
  borrado     TEXT
);
CREATE INDEX archivos_consulta ON archivos (consulta_id, subido);
CREATE INDEX archivos_subido ON archivos (subido);
