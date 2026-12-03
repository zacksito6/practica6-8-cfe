\c postgres
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE datname = 'cfe_apagones_p9' AND pid <> pg_backend_pid();

DROP DATABASE IF EXISTS cfe_apagones_p9;
CREATE DATABASE cfe_apagones_p9;

\c cfe_apagones_p9

\i /workspace/practica9-12/migraciones/01_esquema_y_datos.sql
\i /workspace/practica9-12/migraciones/02_vistas_y_permisos.sql
\i /workspace/practica9-12/migraciones/03_tabla_historica.sql

SELECT table_name AS tabla,
       (xpath('/row/cnt/text()', xml_count))[1]::text::int AS renglones
FROM (
    SELECT table_name,
           query_to_xml(format('SELECT count(*) AS cnt FROM %I.%I', table_schema, table_name), false, true, '') AS xml_count
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
) t
ORDER BY table_name;
