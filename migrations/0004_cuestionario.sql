-- Cuestionario por trámite: el paso intermedio entre registrar la consulta y
-- mandar documentación (data/cuestionarios.ts).
--
-- `cuestionario` guarda un JSON [{ id, pregunta, respuesta }] con el texto de
-- cada pregunta tal como se mostró, para que el panel lo lea aunque las
-- preguntas cambien después. NULL = todavía no lo respondió.
ALTER TABLE consultas ADD COLUMN cuestionario TEXT;
ALTER TABLE consultas ADD COLUMN cuestionario_respondido TEXT;
