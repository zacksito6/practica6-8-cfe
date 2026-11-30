# Practices 6, 7 & 8 - Normalization and Relational Algebra (CFE Outage Platform)

Run the full database setup, migrations, relational algebra SQL verification, and RelaX dataset export with a single command:

    docker compose -f practica6-8/compose.yaml up --abort-on-container-exit

## Expected Output
1. Starts PostgreSQL 16 (cfe_practica6_8_db) with persistent volume pgdata_p6_8.
2. Automatically initializes the normalized schema (01_schema.sql), loads real domain records (02_seed.sql), and executes numbered schema migration (03_migracion.sql).
3. Runs all 13 relational algebra queries (practica6-8/consultas/ejecutar_todas.sql), printing each domain question, relational algebra expression, and resulting rows.
4. Regenerates practica6-8/relax/grupo.txt directly from the database and exits cleanly with code 0.

## Repository Structure
* practica6-8/normalizacion.md: Design guidelines (1.1), functional dependencies, closures, minimal cover (1.2), and 1NF-BCNF proofs (1.3).
* practica6-8/almacen-y-formas-normales.md: Dimensional denormalization analysis on the assigned seismic project (1.4).
* practica6-8/algebra.md: Relational algebra queries, step-by-step expressions, SQL equivalents, and assigned system algebra (2.2 & 2.3).
* practica6-8/migraciones/01_normalizacion.sql: Numbered migration decomposing a denormalized staging table into 3NF/BCNF while preserving records.
* practica6-8/relax/exportar-grupo.py & grupo.txt: Automated RelaX group exporter.
* practica6-8/integrantes/: Individual student deliverables.

## Generative AI Declaration
Generative AI tools were used as a technical assistant to structure Markdown documentation, verify functional dependency closures, and scaffold Docker Compose automation scripts.
