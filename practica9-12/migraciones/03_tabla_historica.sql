CREATE TABLE IF NOT EXISTS reporte_historico (
    id_reporte INT PRIMARY KEY,
    folio_institucional VARCHAR(30) NOT NULL UNIQUE,
    fecha_hora_reporte TIMESTAMP NOT NULL,
    estado_final VARCHAR(30) NOT NULL,
    fecha_archivado TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
