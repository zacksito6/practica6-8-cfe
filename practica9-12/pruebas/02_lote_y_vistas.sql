-- Ejercicio 2.2: Vistas (Reporte, Seguridad y Actualizable)
SELECT * FROM vw_reporte_operativo_fallas;

UPDATE vw_cuadrillas_activas
SET zona = 'Gustavo A. Madero - Norte'
WHERE codigo_cuadrilla = 'CUA-GAM-01';

SELECT id_cuadrilla, codigo_cuadrilla, zona FROM cuadrilla WHERE codigo_cuadrilla = 'CUA-GAM-01';

-- Prueba de seguridad con rol_consulta_cfe
SET ROLE rol_consulta_cfe;
SELECT * FROM vw_reportes_publicos;
-- Intentar leer la tabla base debe fallar por falta de permisos:
\set ON_ERROR_STOP off
SELECT * FROM reporte LIMIT 1;
\set ON_ERROR_STOP on
RESET ROLE;

-- Ejercicio 2.4: Edición de valores en lote dentro de una transacción
SELECT COUNT(*) AS reportes_activos_antes FROM reporte;
SELECT COUNT(*) AS reportes_historicos_antes FROM reporte_historico;

BEGIN;

-- 1) INSERT desde consulta: archivar reportes 'resuelto' o 'cerrado' sin orden abierta
INSERT INTO reporte_historico (id_reporte, folio_institucional, fecha_hora_reporte, estado_final)
SELECT r.id_reporte, r.folio_institucional, r.fecha_hora_reporte, r.estado_reporte
FROM reporte r
WHERE r.estado_reporte IN ('resuelto', 'cerrado')
  AND NOT EXISTS (
      SELECT 1 FROM orden_trabajo o
      WHERE o.id_reporte = r.id_reporte AND o.fecha_cierre IS NULL
  );

-- 2) UPDATE en lote sobre los registros respaldados
UPDATE reporte
SET descripcion_falla = descripcion_falla || ' [ARCHIVADO]'
WHERE id_reporte IN (SELECT id_reporte FROM reporte_historico);

-- 3) DELETE con subconsulta limpiando dependientes y tabla principal
DELETE FROM auditoria_atencion
WHERE id_orden IN (
    SELECT id_orden FROM orden_trabajo
    WHERE id_reporte IN (SELECT id_reporte FROM reporte_historico)
);

DELETE FROM orden_trabajo
WHERE id_reporte IN (SELECT id_reporte FROM reporte_historico);

DELETE FROM reporte_por_servicio
WHERE id_reporte IN (SELECT id_reporte FROM reporte_historico);

DELETE FROM reporte_afecta_transformador
WHERE id_reporte IN (SELECT id_reporte FROM reporte_historico);

DELETE FROM reporte
WHERE id_reporte IN (SELECT id_reporte FROM reporte_historico);

COMMIT;

SELECT COUNT(*) AS reportes_activos_despues FROM reporte;
SELECT COUNT(*) AS reportes_historicos_despues FROM reporte_historico;
SELECT * FROM reporte_historico;
