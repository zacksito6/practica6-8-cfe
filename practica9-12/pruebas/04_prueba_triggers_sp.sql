CALL sp_asignar_orden_trabajo(3, 11, 2, 'critica');

SELECT id_reporte, folio_institucional, estado_reporte FROM reporte WHERE id_reporte = 11;
SELECT id_cuadrilla, codigo_cuadrilla, disponible FROM cuadrilla WHERE id_cuadrilla = 2;
SELECT * FROM bitacora_estado_reporte;

\set ON_ERROR_STOP off
UPDATE orden_trabajo
SET fecha_cierre = '2020-01-01 00:00:00'
WHERE id_orden = 3;
\set ON_ERROR_STOP on

UPDATE orden_trabajo
SET fecha_cierre = CURRENT_TIMESTAMP + INTERVAL '2 hours'
WHERE id_orden = 3;

SELECT id_reporte, folio_institucional, estado_reporte FROM reporte WHERE id_reporte = 11;
SELECT * FROM bitacora_estado_reporte ORDER BY id_bitacora;
