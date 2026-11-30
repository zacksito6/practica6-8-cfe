-- Migracion 01: Demostracion de normalizacion (Ejercicio 1.3)
-- Crea tabla desnormalizada con datos reales del dominio y la normaliza a 3FN/BCNF sin perdida de filas.

BEGIN;

CREATE TABLE IF NOT EXISTS registro_plano_atencion (
    id_orden INT PRIMARY KEY,
    id_reporte INT NOT NULL,
    folio_institucional VARCHAR(30) NOT NULL,
    tipo_falla VARCHAR(20) NOT NULL,
    id_cuadrilla INT,
    codigo_cuadrilla VARCHAR(20),
    zona_cuadrilla VARCHAR(100),
    prioridad VARCHAR(10) NOT NULL,
    diagnostico_tecnico TEXT
);

INSERT INTO registro_plano_atencion (
    id_orden, id_reporte, folio_institucional, tipo_falla,
    id_cuadrilla, codigo_cuadrilla, zona_cuadrilla, prioridad, diagnostico_tecnico
)
SELECT
    o.id_orden, r.id_reporte, r.folio_institucional, r.tipo_falla,
    c.id_cuadrilla, c.codigo_cuadrilla, c.zona, o.prioridad, o.diagnostico_tecnico
FROM orden_trabajo o
JOIN reporte r ON o.id_reporte = r.id_reporte
LEFT JOIN cuadrilla c ON o.id_cuadrilla = c.id_cuadrilla
ON CONFLICT (id_orden) DO NOTHING;

-- Descomposicion sin perdida en entidades 3FN/BCNF
CREATE TABLE IF NOT EXISTS cat_reporte_resumen (
    id_reporte INT PRIMARY KEY,
    folio_institucional VARCHAR(30) NOT NULL UNIQUE,
    tipo_falla VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS cat_cuadrilla_resumen (
    id_cuadrilla INT PRIMARY KEY,
    codigo_cuadrilla VARCHAR(20) NOT NULL UNIQUE,
    zona_cuadrilla VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS orden_normalizada_3fn (
    id_orden INT PRIMARY KEY,
    id_reporte INT NOT NULL REFERENCES cat_reporte_resumen(id_reporte),
    id_cuadrilla INT REFERENCES cat_cuadrilla_resumen(id_cuadrilla),
    prioridad VARCHAR(10) NOT NULL,
    diagnostico_tecnico TEXT
);

INSERT INTO cat_reporte_resumen (id_reporte, folio_institucional, tipo_falla)
SELECT DISTINCT id_reporte, folio_institucional, tipo_falla
FROM registro_plano_atencion
ON CONFLICT (id_reporte) DO NOTHING;

INSERT INTO cat_cuadrilla_resumen (id_cuadrilla, codigo_cuadrilla, zona_cuadrilla)
SELECT DISTINCT id_cuadrilla, codigo_cuadrilla, zona_cuadrilla
FROM registro_plano_atencion
WHERE id_cuadrilla IS NOT NULL
ON CONFLICT (id_cuadrilla) DO NOTHING;

INSERT INTO orden_normalizada_3fn (id_orden, id_reporte, id_cuadrilla, prioridad, diagnostico_tecnico)
SELECT id_orden, id_reporte, id_cuadrilla, prioridad, diagnostico_tecnico
FROM registro_plano_atencion
ON CONFLICT (id_orden) DO NOTHING;

COMMIT;
