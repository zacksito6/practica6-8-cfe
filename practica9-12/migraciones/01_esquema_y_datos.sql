-- Esquema completo normalizado (3FN / FNBC) + Datos iniciales del proyecto CFE Apagones
BEGIN;

CREATE TABLE alcaldia (
    id_alcaldia INT PRIMARY KEY,
    nombre VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE colonia (
    id_alcaldia INT NOT NULL REFERENCES alcaldia(id_alcaldia),
    nombre_colonia VARCHAR(100) NOT NULL,
    PRIMARY KEY (id_alcaldia, nombre_colonia)
);

CREATE TABLE subestacion (
    id_subestacion INT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    estado_operativo VARCHAR(30) NOT NULL CHECK (estado_operativo IN ('en_operacion', 'mantenimiento', 'fuera_servicio')),
    latitud NUMERIC(9,6) NOT NULL,
    longitud NUMERIC(9,6) NOT NULL
);

CREATE TABLE transformador (
    id_transformador INT PRIMARY KEY,
    numero_serie_cfe VARCHAR(30) NOT NULL UNIQUE,
    capacidad_kva NUMERIC(8,2) NOT NULL CHECK (capacidad_kva > 0),
    tipo_instalacion VARCHAR(30) NOT NULL CHECK (tipo_instalacion IN ('poste', 'subterraneo', 'pedestal')),
    id_subestacion INT NOT NULL REFERENCES subestacion(id_subestacion),
    id_alcaldia INT NOT NULL,
    nombre_colonia VARCHAR(100) NOT NULL,
    FOREIGN KEY (id_alcaldia, nombre_colonia) REFERENCES colonia(id_alcaldia, nombre_colonia)
);

CREATE TABLE cliente (
    numero_servicio CHAR(12) PRIMARY KEY,
    nombre_titular VARCHAR(120) NOT NULL,
    telefono VARCHAR(20),
    correo VARCHAR(120),
    id_alcaldia INT NOT NULL,
    nombre_colonia VARCHAR(100) NOT NULL,
    FOREIGN KEY (id_alcaldia, nombre_colonia) REFERENCES colonia(id_alcaldia, nombre_colonia)
);

CREATE TABLE cuadrilla (
    id_cuadrilla INT PRIMARY KEY,
    codigo_cuadrilla VARCHAR(20) NOT NULL UNIQUE,
    zona VARCHAR(80) NOT NULL,
    disponible BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE tecnico (
    id_tecnico INT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    especialidad VARCHAR(60) NOT NULL,
    id_cuadrilla INT NOT NULL REFERENCES cuadrilla(id_cuadrilla)
);

CREATE TABLE supervisor (
    id_supervisor INT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    zona_supervision VARCHAR(80) NOT NULL
);

CREATE TABLE reporte (
    id_reporte INT PRIMARY KEY,
    folio_institucional VARCHAR(30) NOT NULL UNIQUE,
    fecha_hora_reporte TIMESTAMP NOT NULL,
    estado_reporte VARCHAR(30) NOT NULL CHECK (estado_reporte IN ('abierto', 'en_proceso', 'resuelto', 'cerrado')),
    descripcion_falla TEXT NOT NULL
);

CREATE TABLE reporte_por_servicio (
    id_reporte INT PRIMARY KEY REFERENCES reporte(id_reporte),
    numero_servicio CHAR(12) NOT NULL REFERENCES cliente(numero_servicio),
    medio_reporte VARCHAR(30) NOT NULL CHECK (medio_reporte IN ('telefono', 'app', 'portal_web', 'ventanilla'))
);

CREATE TABLE reporte_afecta_transformador (
    id_reporte INT NOT NULL REFERENCES reporte(id_reporte),
    id_transformador INT NOT NULL REFERENCES transformador(id_transformador),
    PRIMARY KEY (id_reporte, id_transformador)
);

CREATE TABLE orden_trabajo (
    id_orden INT PRIMARY KEY,
    id_reporte INT NOT NULL REFERENCES reporte(id_reporte),
    id_cuadrilla INT NOT NULL REFERENCES cuadrilla(id_cuadrilla),
    prioridad VARCHAR(20) NOT NULL CHECK (prioridad IN ('baja', 'media', 'alta', 'critica')),
    fecha_asignacion TIMESTAMP NOT NULL,
    fecha_cierre TIMESTAMP
);

CREATE TABLE auditoria_atencion (
    id_orden INT PRIMARY KEY REFERENCES orden_trabajo(id_orden),
    id_supervisor INT NOT NULL REFERENCES supervisor(id_supervisor),
    cumple_sla BOOLEAN NOT NULL
);

-- Carga de datos iniciales
INSERT INTO alcaldia VALUES
(1, 'Gustavo A. Madero'),
(2, 'Iztapalapa');

INSERT INTO colonia VALUES
(1, 'Lindavista'),
(1, 'Zacatenco'),
(2, 'Santa Martha Acatitla');

INSERT INTO subestacion VALUES
(1, 'SE Magdalena de las Salinas', 'en_operacion', 19.495000, -99.118000),
(2, 'SE Iztapalapa Norte', 'en_operacion', 19.362000, -99.071000);

INSERT INTO transformador VALUES
(1, 'TR-GAM-0001', 75.00, 'poste', 1, 1, 'Lindavista'),
(2, 'TR-GAM-0002', 112.50, 'poste', 1, 1, 'Zacatenco'),
(3, 'TR-IZT-0001', 150.00, 'subterraneo', 2, 2, 'Santa Martha Acatitla');

INSERT INTO cliente VALUES
('010000000001', 'Carlos Mendoza Ruiz', '5511223344', 'carlos.m@correo.mx', 1, 'Lindavista'),
('010000000003', 'Elena Torres Vega', '5599887766', 'elena.t@correo.mx', 1, 'Zacatenco'),
('020000000001', 'Jorge Ramírez Soto', '5544332211', 'jorge.r@correo.mx', 2, 'Santa Martha Acatitla');

INSERT INTO cuadrilla VALUES
(1, 'CUA-GAM-01', 'Gustavo A. Madero', TRUE),
(2, 'CUA-IZT-01', 'Iztapalapa', TRUE);

INSERT INTO tecnico VALUES
(1, 'Luis Herrera', 'Media Tensión', 1),
(2, 'Marco Díaz', 'Transformadores', 1),
(3, 'Sofía Castro', 'Líneas Aéreas', 2);

INSERT INTO supervisor VALUES
(1, 'Gabriela Núñez', 'Norte-Oriente'),
(2, 'Roberto Salinas', 'Sur');

INSERT INTO reporte VALUES
(1, 'REP-2026-0001', '2026-11-10 08:15:00', 'resuelto', 'Variación de voltaje en sector residencial'),
(2, 'REP-2026-0002', '2026-11-12 14:20:00', 'en_proceso', 'Transformador con zumbido y pérdida de fase'),
(10, 'REP-2026-0010', '2026-11-15 09:05:00', 'cerrado', 'Corte total tras rama sobre línea primaria'),
(11, 'REP-2026-0011', '2026-11-18 19:40:00', 'abierto', 'Sin suministro en manzana 4');

INSERT INTO reporte_por_servicio VALUES
(1, '010000000001', 'telefono'),
(10, '010000000003', 'app'),
(11, '020000000001', 'telefono');

INSERT INTO reporte_afecta_transformador VALUES
(1, 1),
(2, 2),
(10, 2),
(11, 3);

INSERT INTO orden_trabajo VALUES
(1, 1, 1, 'alta', '2026-11-10 08:45:00', '2026-11-10 11:30:00'),
(2, 2, 1, 'media', '2026-11-12 15:00:00', NULL);

INSERT INTO auditoria_atencion VALUES
(1, 1, TRUE),
(2, 1, FALSE);

COMMIT;
