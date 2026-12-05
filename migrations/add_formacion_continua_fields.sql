-- Formación Continua: área temática, tipo, slug y metadatos de programa.
-- area (varchar legacy) pasaba a ser tipo de oferta ("Curso Virtual"); ahora:
--   tipo = diplomado|curso|taller
--   area_slug = psicologia|educacion|empresas|maternidad-y-crianza

ALTER TABLE diplomados
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS area_slug TEXT,
  ADD COLUMN IF NOT EXISTS tipo TEXT,
  ADD COLUMN IF NOT EXISTS modalidad TEXT,
  ADD COLUMN IF NOT EXISTS duracion TEXT,
  ADD COLUMN IF NOT EXISTS constancia TEXT,
  ADD COLUMN IF NOT EXISTS inversion_mxn NUMERIC,
  ADD COLUMN IF NOT EXISTS dirigido_a TEXT,
  ADD COLUMN IF NOT EXISTS temario JSONB,
  ADD COLUMN IF NOT EXISTS docentes JSONB,
  ADD COLUMN IF NOT EXISTS faqs JSONB,
  ADD COLUMN IF NOT EXISTS estado_inscripcion TEXT;

-- Migrar tipo desde area legacy
UPDATE diplomados
SET tipo = CASE
  WHEN lower(area) LIKE '%diplom%' OR lower(area) LIKE '%diplm%' THEN 'diplomado'
  WHEN lower(area) LIKE '%taller%' THEN 'taller'
  ELSE 'curso'
END
WHERE tipo IS NULL OR TRIM(tipo) = '';

-- Corrección explícita del seed con typo "Diplmado"
UPDATE diplomados SET tipo = 'diplomado' WHERE id = 1;

-- Programas actuales → Psicología (confirmado)
UPDATE diplomados
SET area_slug = 'psicologia'
WHERE area_slug IS NULL OR TRIM(area_slug) = '';

UPDATE diplomados
SET modalidad = COALESCE(NULLIF(TRIM(modalidad), ''), 'En línea')
WHERE modalidad IS NULL OR TRIM(modalidad) = '';

-- Slugs desde título (solo si faltan)
UPDATE diplomados SET slug = 'estructuras-clinicas' WHERE id = 1 AND (slug IS NULL OR slug = '');
UPDATE diplomados SET slug = 'clinica-del-trauma' WHERE id = 2 AND (slug IS NULL OR slug = '');
UPDATE diplomados SET slug = 'enuresis-y-encopresis' WHERE id = 3 AND (slug IS NULL OR slug = '');
UPDATE diplomados SET slug = 'herramientas-narrativas-para-terapia' WHERE id = 4 AND (slug IS NULL OR slug = '');
UPDATE diplomados SET slug = 'trauma-en-la-infancia' WHERE id = 5 AND (slug IS NULL OR slug = '');
UPDATE diplomados SET slug = 'terapia-de-juego-centrada-en-el-nino' WHERE id = 6 AND (slug IS NULL OR slug = '');

CREATE UNIQUE INDEX IF NOT EXISTS uq_diplomados_slug
  ON diplomados (slug)
  WHERE slug IS NOT NULL AND TRIM(slug) <> '';

CREATE INDEX IF NOT EXISTS idx_diplomados_area_slug
  ON diplomados (area_slug)
  WHERE activo = true;
