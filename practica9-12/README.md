# Prácticas 9 a 12 — Proyecto Sistema de Gestión de Apagones CFE

Estructura de entregables del bloque final (Plan ISC 2020 — ESCOM IPN):

* **Parte 1 (Cálculo Relacional):** `Practica9_Calculo_Relacional_CFE.docx` y evidencias en `evidencias/` (5 consultas TRC ejecutadas en RelaX, DRC y análisis de división en 3 lenguajes).
* **Parte 2 (Creación desde cero, Vistas, Portabilidad y Lote):**
  * `migraciones/00_reconstruir_desde_cero.sql`: script idempotente (`DROP DATABASE` / `CREATE DATABASE`) con conteo de renglones.
  * `migraciones/01_esquema_y_datos.sql`: esquema normalizado (13 tablas) y carga inicial.
  * `migraciones/02_vistas_y_permisos.sql`: vistas de reporte (`vw_reporte_operativo_fallas`), seguridad (`vw_reportes_publicos` con `rol_consulta_cfe`) y actualizable (`vw_cuadrillas_activas`).
  * `migraciones/03_tabla_historica.sql` y `pruebas/02_lote_y_vistas.sql`: transacción en lote (`INSERT ... SELECT`, `UPDATE`, `DELETE` con subconsulta).
  * `portabilidad.md`: migración a SQLite 3 y comparación con ANSI SQL.
* **Parte 3 (Consultas SQL, Cuestionario e Índices):**
  * `consultas/consultas_sql.sql`: 20 preguntas del dominio + 4 consultas adicionales (`WITH` CTE, `LEFT JOIN`, `EXCEPT`, subconsulta correlacionada).
  * `cuestionario_sql.md`: respuestas fundamentadas a las preguntas 21 a 40.
  * `consultas/indices_explain.sql`: índices compuestos/foráneos y planes `EXPLAIN (ANALYZE, BUFFERS)` antes y después.
* **Parte 4 (Disparadores, Procedimientos e Integración Continua):**
  * `migraciones/04_triggers_y_procedimientos.sql` y `pruebas/04_prueba_triggers_sp.sql`: auditoría en `bitacora_estado_reporte`, validación de cierre y `CALL sp_asignar_orden_trabajo`.
  * `.github/workflows/ci_practica9_12.yml`: flujo de verificación automatizada en GitHub Actions.
