import os
import psycopg2

DB_HOST = os.getenv("PGHOST", "db")
DB_PORT = os.getenv("PGPORT", "5432")
DB_NAME = os.getenv("POSTGRES_DB", "cfe_practica6_8")
DB_USER = os.getenv("POSTGRES_USER", "cfe_admin")
DB_PASS = os.getenv("POSTGRES_PASSWORD", "cfe_pass_prueba")

TABLES = [
    ("alcaldia", "SELECT id_alcaldia, nombre FROM alcaldia ORDER BY id_alcaldia LIMIT 20"),
    ("colonia", "SELECT id_alcaldia, nombre_colonia FROM colonia ORDER BY id_alcaldia, nombre_colonia LIMIT 25"),
    ("subestacion", "SELECT id_subestacion, nombre, estado_operativo, latitud, longitud FROM subestacion ORDER BY id_subestacion LIMIT 20"),
    ("transformador", "SELECT id_transformador, numero_serie_cfe, capacidad_kva, tipo_instalacion, id_subestacion, id_alcaldia, nombre_colonia FROM transformador ORDER BY id_transformador LIMIT 25"),
    ("suministro", "SELECT numero_servicio, id_transformador FROM suministro WHERE id_transformador IN (SELECT id_transformador FROM transformador ORDER BY id_transformador LIMIT 25) LIMIT 25"),
    ("cuadrilla", "SELECT id_cuadrilla, codigo_cuadrilla, zona, estatus_disponibilidad FROM cuadrilla ORDER BY id_cuadrilla LIMIT 20"),
    ("tecnico", "SELECT id_tecnico, nombre, rol, id_cuadrilla FROM tecnico ORDER BY id_tecnico LIMIT 25"),
    ("tecnico_especialidad", "SELECT id_tecnico, especialidad FROM tecnico_especialidad WHERE id_tecnico IN (SELECT id_tecnico FROM tecnico ORDER BY id_tecnico LIMIT 25) LIMIT 25"),
    ("supervisor", "SELECT id_supervisor, nombre FROM supervisor ORDER BY id_supervisor LIMIT 20"),
    ("reporte", "SELECT id_reporte, folio_institucional, origen_reporte, tipo_falla, estatus, colonia, alcaldia, id_transformador FROM reporte ORDER BY id_reporte LIMIT 25"),
    ("reporte_por_servicio", "SELECT id_reporte, telefono_contacto, medio_reporte, numero_servicio FROM reporte_por_servicio WHERE id_reporte IN (SELECT id_reporte FROM reporte ORDER BY id_reporte LIMIT 25) LIMIT 20"),
    ("orden_trabajo", "SELECT id_orden, id_reporte, prioridad, id_cuadrilla FROM orden_trabajo WHERE id_reporte IN (SELECT id_reporte FROM reporte ORDER BY id_reporte LIMIT 25) ORDER BY id_orden LIMIT 25"),
    ("auditoria_atencion", "SELECT id_orden, id_supervisor, cumple_sla FROM (SELECT id_orden, id_supervisor, cumplio_sla AS cumple_sla FROM auditoria_atencion WHERE id_orden IN (SELECT id_orden FROM orden_trabajo ORDER BY id_orden LIMIT 25)) sub LIMIT 20")
]

def fmt_val(v):
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "'true'" if v else "'false'"
    if isinstance(v, (int, float)):
        return str(v)
    s = str(v).replace("'", " ").replace("\n", " ").strip()
    return f"'{s}'"

def main():
    conn = psycopg2.connect(host=DB_HOST, port=DB_PORT, dbname=DB_NAME, user=DB_USER, password=DB_PASS)
    cur = conn.cursor()
    lines = ["group: CFE_Apagones_Practica6_8", ""]
    for tname, query in TABLES:
        cur.execute(query)
        cols = [desc[0] for desc in cur.description]
        rows = cur.fetchall()
        lines.append(f"{tname} = {{")
        lines.append("  " + ", ".join(cols))
        for r in rows:
            lines.append("  " + ", ".join(fmt_val(x) for x in r))
        lines.append("}")
        lines.append("")
    out_path = "/app/relax/grupo.txt"
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"[OK] Archivo RelaX regenerado en {out_path} con {len(TABLES)} relaciones.")
    cur.close()
    conn.close()

if __name__ == "__main__":
    main()
