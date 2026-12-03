# Ejercicio 2.3. Portabilidad del Esquema en un Segundo Gestor (SQLite 3)

Se portó el esquema del proyecto **Sistema de Gestión de Apagones CFE** desde **PostgreSQL 16** hacia **SQLite 3**, ejecutando 5 consultas del dominio y comparando su comportamiento con el estándar ANSI SQL.

## 1. Cambios realizados al esquema DDL y sintaxis

| Elemento / Característica | PostgreSQL 16 (Gestor Principal) | SQLite 3 (Segundo Gestor) | Estándar ANSI SQL o Extensión |
| :--- | :--- | :--- | :--- |
| Llaves primarias autoincrementales | `SERIAL PRIMARY KEY` o `GENERATED ALWAYS AS IDENTITY` | `INTEGER PRIMARY KEY AUTOINCREMENT` | `GENERATED ... AS IDENTITY` es ANSI SQL:2003; `SERIAL` y `AUTOINCREMENT` son extensiones. |
| Tipos numéricos decimales | `NUMERIC(8,2)` / `NUMERIC(9,6)` | `REAL` o `NUMERIC` (afinidad dinámica) | `NUMERIC` / `DECIMAL` son estándar ANSI SQL; la afinidad dinámica es propia de SQLite. |
| Cadenas de longitud fija/variable | `VARCHAR(30)`, `CHAR(12)` | `TEXT` (sin restricción de longitud sin `CHECK`) | `VARCHAR` / `CHAR` son estándar ANSI SQL; `TEXT` sin límite es extensión. |
| Tipo booleano | `BOOLEAN` (`TRUE` / `FALSE`) | `INTEGER` (`1` / `0`) | `BOOLEAN` es estándar ANSI SQL:1999; su almacenamiento como entero es extensión de SQLite. |
| Concatenación de cadenas | Operador `||` | Operador `||` | `||` es estándar ANSI SQL (en MariaDB/MySQL sin `PIPES_AS_CONCAT` se requiere `CONCAT()`). |
| Integridad referencial (`FK`) | Activa por defecto | Requiere `PRAGMA foreign_keys = ON;` por sesión | `FOREIGN KEY` es estándar ANSI SQL; `PRAGMA` es extensión de SQLite. |
| Marcas de tiempo | `TIMESTAMP` y `CURRENT_TIMESTAMP` / `NOW()` | `TEXT` ISO-8601 y `CURRENT_TIMESTAMP` | `CURRENT_TIMESTAMP` es estándar ANSI SQL; `NOW()` es extensión de PostgreSQL. |

## 2. Ejecución de 5 consultas en SQLite 3 y comparación de resultados

1. **Transformadores en poste > 100 kVA:** `SELECT id_transformador, numero_serie_cfe, capacidad_kva, nombre_colonia FROM transformador WHERE tipo_instalacion = 'poste' AND capacidad_kva > 100;` -> Devuelve `(2, 'TR-GAM-0002', 112.5, 'Zacatenco')`. Idéntico a PostgreSQL.
2. **Subestaciones con transformadores (`EXISTS`):** `SELECT s.id_subestacion, s.nombre, s.estado_operativo FROM subestacion s WHERE EXISTS (SELECT 1 FROM transformador t WHERE t.id_subestacion = s.id_subestacion);` -> Devuelve las 2 subestaciones activas. Idéntico a PostgreSQL.
3. **Cuadrillas sin órdenes (`NOT EXISTS`):** `SELECT c.id_cuadrilla, c.codigo_cuadrilla, c.zona FROM cuadrilla c WHERE NOT EXISTS (SELECT 1 FROM orden_trabajo o WHERE o.id_cuadrilla = c.id_cuadrilla);` -> Devuelve `(2, 'CUA-IZT-01', 'Iztapalapa')`. Idéntico a PostgreSQL.
4. **Reportes por servicio (`JOIN`):** `SELECT r.id_reporte, r.folio_institucional, s.numero_servicio, s.medio_reporte FROM reporte r JOIN reporte_por_servicio s ON r.id_reporte = s.id_reporte;` -> Devuelve 3 filas (`REP-2026-0001`, `REP-2026-0010`, `REP-2026-0011`). Idéntico a PostgreSQL.
5. **Concatenación de ubicación:** `SELECT numero_serie_cfe, nombre_colonia || ' (' || tipo_instalacion || ')' AS ubicacion FROM transformador;` -> Devuelve las 3 cadenas formateadas idénticas en ambos gestores.
