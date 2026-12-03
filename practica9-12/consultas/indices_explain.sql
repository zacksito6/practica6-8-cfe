INSERT INTO reporte (id_reporte, folio_institucional, fecha_hora_reporte, estado_reporte, descripcion_falla)
SELECT g,
       'REP-BENCH-' || LPAD(g::text, 6, '0'),
       TIMESTAMP '2026-01-01 00:00:00' + (g || ' minutes')::interval,
       CASE (g % 4)
           WHEN 0 THEN 'cerrado'
           WHEN 1 THEN 'resuelto'
           WHEN 2 THEN 'en_proceso'
           ELSE 'abierto'
       END,
       'Falla sintética #' || g
FROM generate_series(100, 15099) AS g;

ANALYZE reporte;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id_reporte, folio_institucional, fecha_hora_reporte
FROM reporte
WHERE estado_reporte = 'abierto'
  AND fecha_hora_reporte >= '2026-01-10 00:00:00';

CREATE INDEX idx_reporte_estado_fecha ON reporte (estado_reporte, fecha_hora_reporte);
CREATE INDEX idx_orden_trabajo_id_reporte ON orden_trabajo (id_reporte);

ANALYZE reporte;
ANALYZE orden_trabajo;

EXPLAIN (ANALYZE, BUFFERS)
SELECT id_reporte, folio_institucional, fecha_hora_reporte
FROM reporte
WHERE estado_reporte = 'abierto'
  AND fecha_hora_reporte >= '2026-01-10 00:00:00';
