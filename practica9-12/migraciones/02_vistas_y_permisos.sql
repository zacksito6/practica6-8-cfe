-- Vista 1: Reporte operativo (oculta reunión de 4 tablas)
CREATE OR REPLACE VIEW vw_reporte_operativo_fallas AS
SELECT
    r.id_reporte,
    r.folio_institucional,
    r.estado_reporte,
    r.fecha_hora_reporte,
    t.numero_serie_cfe AS transformador,
    t.nombre_colonia AS colonia,
    s.nombre AS subestacion_alimentadora
FROM reporte r
JOIN reporte_afecta_transformador rat ON r.id_reporte = rat.id_reporte
JOIN transformador t ON rat.id_transformador = t.id_transformador
JOIN subestacion s ON t.id_subestacion = s.id_subestacion;

-- Vista 2: Seguridad (omite datos sensibles del reporte/servicio)
CREATE OR REPLACE VIEW vw_reportes_publicos AS
SELECT
    id_reporte,
    folio_institucional,
    fecha_hora_reporte,
    estado_reporte,
    descripcion_falla
FROM reporte;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'rol_consulta_cfe') THEN
        CREATE ROLE rol_consulta_cfe NOLOGIN;
    END IF;
END $$;

REVOKE ALL ON reporte, reporte_por_servicio FROM rol_consulta_cfe;
GRANT USAGE ON SCHEMA public TO rol_consulta_cfe;
GRANT SELECT ON vw_reportes_publicos TO rol_consulta_cfe;

-- Vista 3: Actualizable (sobre una única tabla sin agregaciones)
CREATE OR REPLACE VIEW vw_cuadrillas_activas AS
SELECT
    id_cuadrilla,
    codigo_cuadrilla,
    zona,
    disponible
FROM cuadrilla
WHERE disponible = TRUE;
