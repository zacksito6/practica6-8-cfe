-- ============================================================================
-- PARTE 3: CONSULTAS EN SQL (PRÁCTICAS 9-12) - PROYECTO CFE APAGONES
-- ============================================================================

-- ----------------------------------------------------------------------------
-- BLOQUE A: Las 20 preguntas del dominio (heredadas de Prácticas 6-8) en SQL
-- ----------------------------------------------------------------------------

-- 01. Transformadores en poste con capacidad > 100 kVA
SELECT id_transformador, numero_serie_cfe, capacidad_kva, nombre_colonia
FROM transformador
WHERE tipo_instalacion = 'poste' AND capacidad_kva > 100;

-- 02. Subestaciones en operación
SELECT id_subestacion, nombre, latitud, longitud
FROM subestacion
WHERE estado_operativo = 'en_operacion';

-- 03. Reportes abiertos o en proceso
SELECT id_reporte, folio_institucional, fecha_hora_reporte, estado_reporte
FROM reporte
WHERE estado_reporte IN ('abierto', 'en_proceso');

-- 04. Clientes registrados en la alcaldía Gustavo A. Madero
SELECT c.numero_servicio, c.nombre_titular, c.nombre_colonia
FROM cliente c
JOIN alcaldia a ON c.id_alcaldia = a.id_alcaldia
WHERE a.nombre = 'Gustavo A. Madero';

-- 05. Transformadores junto con el nombre de su subestación alimentadora
SELECT t.numero_serie_cfe, t.capacidad_kva, t.tipo_instalacion, s.nombre AS subestacion
FROM transformador t
JOIN subestacion s ON t.id_subestacion = s.id_subestacion;

-- 06. Técnicos asignados a cada cuadrilla
SELECT cu.codigo_cuadrilla, cu.zona, te.nombre AS tecnico, te.especialidad
FROM cuadrilla cu
JOIN tecnico te ON cu.id_cuadrilla = te.id_cuadrilla
ORDER BY cu.codigo_cuadrilla, te.nombre;

-- 07. Reportes levantados por servicio eléctrico y datos del titular
SELECT r.folio_institucional, r.estado_reporte, rps.medio_reporte, cl.numero_servicio, cl.nombre_titular
FROM reporte r
JOIN reporte_por_servicio rps ON r.id_reporte = rps.id_reporte
JOIN cliente cl ON rps.numero_servicio = cl.numero_servicio;

-- 08. Órdenes de trabajo con folio de reporte y cuadrilla asignada
SELECT o.id_orden, r.folio_institucional, c.codigo_cuadrilla, o.prioridad, o.fecha_asignacion, o.fecha_cierre
FROM orden_trabajo o
JOIN reporte r ON o.id_reporte = r.id_reporte
JOIN





Set-Content -Path "practica9-12\consultas\consultas_sql.sql" -Encoding UTF8 -Value @'
-- 01. Transformadores en poste con capacidad > 100 kVA
SELECT id_transformador, numero_serie_cfe, capacidad_kva, nombre_colonia
FROM transformador
WHERE tipo_instalacion = 'poste' AND capacidad_kva > 100;

-- 02. Subestaciones en operación
SELECT id_subestacion, nombre, latitud, longitud
FROM subestacion
WHERE estado_operativo = 'en_operacion';

-- 03. Reportes abiertos o en proceso
SELECT id_reporte, folio_institucional, fecha_hora_reporte, estado_reporte
FROM reporte
WHERE estado_reporte IN ('abierto', 'en_proceso');

-- 04. Clientes registrados en la alcaldía Gustavo A. Madero
SELECT c.numero_servicio, c.nombre_titular, c.nombre_colonia
FROM cliente c
JOIN alcaldia a ON c.id_alcaldia = a.id_alcaldia
WHERE a.nombre = 'Gustavo A. Madero';

-- 05. Transformadores junto con el nombre de su subestación alimentadora
SELECT t.numero_serie_cfe, t.capacidad_kva, t.tipo_instalacion, s.nombre AS subestacion
FROM transformador t
JOIN subestacion s ON t.id_subestacion = s.id_subestacion;

-- 06. Técnicos asignados a cada cuadrilla
SELECT cu.codigo_cuadrilla, cu.zona, te.nombre AS tecnico, te.especialidad
FROM cuadrilla cu
JOIN tecnico te ON cu.id_cuadrilla = te.id_cuadrilla
ORDER BY cu.codigo_cuadrilla, te.nombre;

-- 07. Reportes levantados por servicio eléctrico y datos del titular
SELECT r.folio_institucional, r.estado_reporte, rps.medio_reporte, cl.numero_servicio, cl.nombre_titular
FROM reporte r
JOIN reporte_por_servicio rps ON r.id_reporte = rps.id_reporte
JOIN cliente cl ON rps.numero_servicio = cl.numero_servicio;

-- 08. Órdenes de trabajo con folio de reporte y cuadrilla asignada
SELECT o.id_orden, r.folio_institucional, c.codigo_cuadrilla, o.prioridad, o.fecha_asignacion, o.fecha_cierre
FROM orden_trabajo o
JOIN reporte r ON o.id_reporte = r.id_reporte
JOIN cuadrilla c ON o.id_cuadrilla = c.id_cuadrilla;

-- 09. Subestaciones que alimentan al menos un transformador (EXISTS)
SELECT s.id_subestacion, s.nombre, s.estado_operativo
FROM subestacion s
WHERE EXISTS (
    SELECT 1 FROM transformador t WHERE t.id_subestacion = s.id_subestacion
);

-- 10. Cuadrillas que aún no tienen órdenes de trabajo asignadas (NOT EXISTS)
SELECT c.id_cuadrilla, c.codigo_cuadrilla, c.zona
FROM cuadrilla c
WHERE NOT EXISTS (
    SELECT 1 FROM orden_trabajo o WHERE o.id_cuadrilla = c.id_cuadrilla
);

-- 11. Cantidad de transformadores y capacidad total (kVA) por subestación
SELECT s.nombre AS subestacion,
       COUNT(t.id_transformador) AS total_transformadores,
       SUM(t.capacidad_kva) AS capacidad_total_kva
FROM subestacion s
LEFT JOIN transformador t ON s.id_subestacion = t.id_subestacion
GROUP BY s.id_subestacion, s.nombre;

-- 12. Total de reportes agrupados por estado operativo
SELECT estado_reporte, COUNT(*) AS total_reportes
FROM reporte
GROUP BY estado_reporte
ORDER BY total_reportes DESC;
-- 13. Colonias con más de un reporte de falla asociado a sus transformadores
SELECT t.nombre_colonia, COUNT(rat.id_reporte) AS incidentes
FROM transformador t
JOIN reporte_afecta_transformador rat ON t.id_transformador = rat.id_transformador
GROUP BY t.nombre_colonia
HAVING COUNT(rat.id_reporte) > 1;

-- 14. Capacidad promedio, mínima y máxima de los transformadores por tipo de instalación
SELECT tipo_instalacion,
       ROUND(AVG(capacidad_kva), 2) AS promedio_kva,
       MIN(capacidad_kva) AS minima_kva,
       MAX(capacidad_kva) AS maxima_kva
FROM transformador
GROUP BY tipo_instalacion;

-- 15. Órdenes de trabajo auditadas con dictamen de cumplimiento de SLA
SELECT o.id_orden, r.folio_institucional, s.nombre AS supervisor, a.cumple_sla
FROM auditoria_atencion a
JOIN orden_trabajo o ON a.id_orden = o.id_orden
JOIN reporte r ON o.id_reporte = r.id_reporte
JOIN supervisor s ON a.id_supervisor = s.id_supervisor;

-- 16. Reportes que afectan transformadores subterráneos
SELECT DISTINCT r.id_reporte, r.folio_institucional, r.descripcion_falla
FROM reporte r
JOIN reporte_afecta_transformador rat ON r.id_reporte = rat.id_reporte
JOIN transformador t ON rat.id_transformador = t.id_transformador
WHERE t.tipo_instalacion = 'subterraneo';

-- 17. Clientes que han levantado al menos un reporte por teléfono
SELECT cl.numero_servicio, cl.nombre_titular, cl.telefono
FROM cliente cl
WHERE cl.numero_servicio IN (
    SELECT rps.numero_servicio
    FROM reporte_por_servicio rps
    WHERE rps.medio_reporte = 'telefono'
);

-- 18. Órdenes de trabajo pendientes de cierre (fecha_cierre IS NULL)
SELECT id_orden, id_reporte, id_cuadrilla, prioridad, fecha_asignacion
FROM orden_trabajo
WHERE fecha_cierre IS NULL;

-- 19. Supervisores que han auditado TODAS las prioridades auditadas (División)
SELECT s.id_supervisor, s.nombre
FROM supervisor s
WHERE NOT EXISTS (
    SELECT 1
    FROM auditoria_atencion a1
    JOIN orden_trabajo o1 ON o1.id_orden = a1.id_orden
    WHERE NOT EXISTS (
        SELECT 1
        FROM auditoria_atencion a2
        JOIN orden_trabajo o2 ON o2.id_orden = a2.id_orden
        WHERE a2.id_supervisor = s.id_supervisor
          AND o2.prioridad = o1.prioridad
    )
);

-- 20. Resumen ejecutivo por alcaldía
SELECT a.nombre AS alcaldia,
       COUNT(DISTINCT c.nombre_colonia) AS total_colonias,
       COUNT(DISTINCT t.id_transformador) AS total_transformadores,
       COUNT(DISTINCT cl.numero_servicio) AS total_clientes
FROM alcaldia a
LEFT JOIN colonia c ON a.id_alcaldia = c.id_alcaldia
LEFT JOIN transformador t ON c.id_alcaldia = t.id_alcaldia AND c.nombre_colonia = t.nombre_colonia
LEFT JOIN cliente cl ON c.id_alcaldia = cl.id_alcaldia AND c.nombre_colonia = cl.nombre_colonia
GROUP BY a.id_alcaldia, a.nombre;

-- 21. (CTE WITH de dos pasos): Carga de incidentes por subestación
WITH conteo_por_subestacion AS (
    SELECT s.id_subestacion,
           s.nombre AS subestacion,
           COUNT(DISTINCT rat.id_reporte) AS total_reportes_asociados
    FROM subestacion s
    LEFT JOIN transformador t ON s.id_subestacion = t.id_subestacion
    LEFT JOIN reporte_afecta_transformador rat ON t.id_transformador = rat.id_transformador
    GROUP BY s.id_subestacion, s.nombre
),
promedio_red AS (
    SELECT AVG(total_reportes_asociados) AS promedio_global
    FROM conteo_por_subestacion
)
SELECT c.subestacion,
       c.total_reportes_asociados,
       ROUND(p.promedio_global, 2) AS promedio_red,
       CASE
           WHEN c.total_reportes_asociados >= p.promedio_global THEN 'Carga Alta / Igual al Promedio'
           ELSE 'Carga Baja'
       END AS nivel_atencion
FROM conteo_por_subestacion c
CROSS JOIN promedio_red p;

-- 22. (LEFT JOIN): Supervisores sin auditorías registradas
SELECT s.id_supervisor, s.nombre, s.zona_supervision
FROM supervisor s
LEFT JOIN auditoria_atencion a ON s.id_supervisor = a.id_supervisor
WHERE a.id_orden IS NULL;

-- 23. (EXCEPT): Transformadores sin reportes abiertos o en proceso
SELECT t.id_transformador, t.numero_serie_cfe, t.nombre_colonia
FROM transformador t
EXCEPT
SELECT t.id_transformador, t.numero_serie_cfe, t.nombre_colonia
FROM transformador t
JOIN reporte_afecta_transformador rat ON t.id_transformador = rat.id_transformador
JOIN reporte r ON rat.id_reporte = r.id_reporte
WHERE r.estado_reporte IN ('abierto', 'en_proceso');

-- 24. (Subconsulta correlacionada): Transformadores con capacidad superior al promedio de su subestación
SELECT t1.id_transformador, t1.numero_serie_cfe, t1.id_subestacion, t1.capacidad_kva
FROM transformador t1
WHERE t1.capacidad_kva > (
    SELECT AVG(t2.capacidad_kva)
    FROM transformador t2
    WHERE t2.id_subestacion = t1.id_subestacion
);
