-- Número correlativo de consulta, el que ve la persona en su constancia
-- ("Consulta Nº 0042") y el que usa la escribanía para referirse a ella.
ALTER TABLE consultas ADD COLUMN numero INTEGER;
CREATE UNIQUE INDEX consultas_numero ON consultas (numero);
