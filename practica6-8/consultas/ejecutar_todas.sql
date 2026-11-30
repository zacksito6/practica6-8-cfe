\echo '================================================================================'
\echo 'CONSULTA 1 (Seleccion y Proyeccion 1): Transformadores subterraneos > 300 kVA'
\echo 'Algebra: pi_{id_transformador, numero_serie_cfe, capacidad_kva, nombre_colonia} (sigma_{tipo_instalacion = subterraneo AND capacidad_kva > 300}(transformador))'
\echo '================================================================================'
SELECT id_transformador, numero_serie_cfe, capacidad_kva, nombre_colonia
FROM transformador
WHERE tipo_instalacion = 'subterraneo' AND capacidad_kva > 300;

\echo '================================================================================'
\echo 'CONSULTA 2 (Seleccion y Proyeccion 2): Reportes activos por sobrecarga'
\echo 'Algebra: pi_{id_reporte, folio_institucional, alcaldia, estatus} (sigma_{tipo_falla = sobrecarga AND estatus != cerrado}(reporte))'
\echo '================================================================================'
SELECT id_reporte, folio_institucional, alcaldia, estatus
FROM reporte
WHERE tipo_falla = 'sobrecarga' AND estatus <> 'cerrado';

\echo '================================================================================'
\echo 'CONSULTA 3 (Seleccion y Proyeccion 3): Ordenes de trabajo de prioridad alta sin cierre'
\echo 'Algebra: pi_{id_orden, id_reporte, prioridad, id_cuadrilla} (sigma_{prioridad = alta AND fecha_cierre IS NULL}(orden_trabajo))'
\echo '================================================================================'
SELECT id_orden, id_reporte, prioridad, id_cuadrilla
FROM orden_trabajo
WHERE prioridad = 'alta' AND fecha_cierre IS NULL;

\echo '================================================================================'
\echo 'CONSULTA 4 (Union): Transformadores con falla reportada o capacidad >= 500 kVA'
\echo 'Algebra: pi_{id_transformador}(sigma_{id_transformador IS NOT NULL}(reporte)) U pi_{id_transformador}(sigma_{capacidad_kva >= 500}(transformador))'
\echo '================================================================================'
SELECT id_transformador FROM reporte WHERE id_transformador IS NOT NULL
UNION
SELECT id_transformador FROM transformador WHERE capacidad_kva >= 500
ORDER BY id_transformador;

\echo '================================================================================'
\echo 'CONSULTA 5 (Diferencia): Cuadrillas registradas que aun no tienen ordenes asignadas'
\echo 'Algebra: pi_{id_cuadrilla}(cuadrilla) - pi_{id_cuadrilla}(sigma_{id_cuadrilla IS NOT NULL}(orden_trabajo))'
\echo '================================================================================'
SELECT id_cuadrilla FROM cuadrilla
EXCEPT
SELECT id_cuadrilla FROM orden_trabajo WHERE id_cuadrilla IS NOT NULL
ORDER BY id_cuadrilla;

\echo '================================================================================'
\echo 'CONSULTA 6 (Interseccion): Ordenes de trabajo ya auditadas'
\echo 'Algebra: pi_{id_orden}(orden_trabajo) intersect pi_{id_orden}(auditoria_atencion)'
\echo '================================================================================'
SELECT id_orden FROM orden_trabajo
INTERSECT
SELECT id_orden FROM auditoria_atencion
ORDER BY id_orden;

\echo '================================================================================'
\echo 'CONSULTA 7 (Producto Cartesiano): Combinaciones teoricas Cuadrilla x Subestacion'
\echo 'Algebra: pi_{codigo_cuadrilla, nombre} (cuadrilla X subestacion)'
\echo '================================================================================'
SELECT c.codigo_cuadrilla, s.nombre AS subestacion
FROM cuadrilla c CROSS JOIN subestacion s
LIMIT 15;

\echo '================================================================================'
\echo 'CONSULTA 8 (Reunion Natural): Reportes por servicio con datos de contacto'
\echo 'Algebra: pi_{id_reporte, folio_institucional, numero_servicio, medio_reporte} (reporte |><| reporte_por_servicio)'
\echo '================================================================================'
SELECT r.id_reporte, r.folio_institucional, rps.numero_servicio, rps.medio_reporte
FROM reporte r
NATURAL JOIN reporte_por_servicio rps;

\echo '================================================================================'
\echo 'CONSULTA 9 (Reunion Theta): Ordenes atendidas por cuadrilla en misma zona de alcaldia'
\echo 'Algebra: pi_{id_orden, folio_institucional, codigo_cuadrilla, zona} (orden_trabajo |><| reporte |><|_{orden.id_cuadrilla = cuadrilla.id_cuadrilla} cuadrilla)'
\echo '================================================================================'
SELECT o.id_orden, r.folio_institucional, c.codigo_cuadrilla, c.zona
FROM orden_trabajo o
JOIN reporte r ON o.id_reporte = r.id_reporte
JOIN cuadrilla c ON o.id_cuadrilla = c.id_cuadrilla;

\echo '================================================================================'
\echo 'CONSULTA 10 (Reunion Externa LEFT JOIN): Todos los reportes y su orden de trabajo (si existe)'
\echo 'Algebra: pi_{id_reporte, folio_institucional, estatus, id_orden, prioridad} (reporte =X| orden_trabajo)'
\echo '================================================================================'
SELECT r.id_reporte, r.folio_institucional, r.estatus, o.id_orden, o.prioridad
FROM reporte r
LEFT JOIN orden_trabajo o ON r.id_reporte = o.id_reporte
ORDER BY r.id_reporte;

\echo '================================================================================'
\echo 'CONSULTA 11 (Agrupacion 1): Total de transformadores y capacidad promedio por subestacion'
\echo 'Algebra: _{id_subestacion} G _{COUNT(id_transformador), AVG(capacidad_kva)} (transformador)'
\echo '================================================================================'
SELECT id_subestacion, COUNT(id_transformador) AS total_transformadores, ROUND(AVG(capacidad_kva), 2) AS promedio_kva
FROM transformador
GROUP BY id_subestacion
ORDER BY id_subestacion;

\echo '================================================================================'
\echo 'CONSULTA 12 (Agrupacion 2): Conteo de reportes por tipo de falla y estatus'
\echo 'Algebra: _{tipo_falla, estatus} G _{COUNT(id_reporte)} (reporte)'
\echo '================================================================================'
SELECT tipo_falla, estatus, COUNT(id_reporte) AS total_reportes
FROM reporte
GROUP BY tipo_falla, estatus
ORDER BY tipo_falla, estatus;

\echo '================================================================================'
\echo 'CONSULTA 13 (Division): Supervisores que han auditado TODAS las prioridades de ordenes auditadas'
\echo 'Algebra: pi_{id_supervisor, prioridad}(auditoria_atencion |><| orden_trabajo) / pi_{prioridad}(orden_trabajo |><| auditoria_atencion)'
\echo '================================================================================'
SELECT s.id_supervisor, s.nombre
FROM supervisor s
WHERE NOT EXISTS (
    SELECT DISTINCT o.prioridad
    FROM orden_trabajo o
    JOIN auditoria_atencion a2 ON o.id_orden = a2.id_orden
    WHERE NOT EXISTS (
        SELECT 1
        FROM auditoria_atencion a
        JOIN orden_trabajo o2 ON a.id_orden = o2.id_orden
        WHERE a.id_supervisor = s.id_supervisor
          AND o2.prioridad = o.prioridad
    )
);
