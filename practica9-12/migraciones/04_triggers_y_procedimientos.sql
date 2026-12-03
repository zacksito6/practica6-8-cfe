CREATE TABLE IF NOT EXISTS bitacora_estado_reporte (
    id_bitacora SERIAL PRIMARY KEY,
    id_reporte INT NOT NULL,
    estado_anterior VARCHAR(30) NOT NULL,
    estado_nuevo VARCHAR(30) NOT NULL,
    usuario_bd VARCHAR(60) NOT NULL DEFAULT CURRENT_USER,
    fecha_cambio TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE OR REPLACE FUNCTION fn_auditar_estado_reporte()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.estado_reporte IS DISTINCT FROM OLD.estado_reporte THEN
        INSERT INTO bitacora_estado_reporte (id_reporte, estado_anterior, estado_nuevo)
        VALUES (NEW.id_reporte, OLD.estado_reporte, NEW.estado_reporte);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_auditoria_cambio_estado_reporte ON reporte;
CREATE TRIGGER trg_auditoria_cambio_estado_reporte
AFTER UPDATE OF estado_reporte ON reporte
FOR EACH ROW
EXECUTE FUNCTION fn_auditar_estado_reporte();

CREATE OR REPLACE FUNCTION fn_validar_cierre_orden()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.fecha_cierre IS NOT NULL THEN
        IF NEW.fecha_cierre < NEW.fecha_asignacion THEN
            RAISE EXCEPTION 'La fecha de cierre (%) no puede ser anterior a la asignación (%)',
                NEW.fecha_cierre, NEW.fecha_asignacion;
        END IF;

        UPDATE reporte
        SET estado_reporte = 'resuelto'
        WHERE id_reporte = NEW.id_reporte
          AND estado_reporte <> 'cerrado';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validar_cierre_orden_y_reporte ON orden_trabajo;
CREATE TRIGGER trg_validar_cierre_orden_y_reporte
BEFORE INSERT OR UPDATE OF fecha_cierre ON orden_trabajo
FOR EACH ROW
EXECUTE FUNCTION fn_validar_cierre_orden();

CREATE OR REPLACE PROCEDURE sp_asignar_orden_trabajo(
    p_id_orden INT,
    p_id_reporte INT,
    p_id_cuadrilla INT,
    p_prioridad VARCHAR
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_disponible BOOLEAN;
    v_estado_rep VARCHAR(30);
BEGIN
    SELECT disponible INTO v_disponible
    FROM cuadrilla
    WHERE id_cuadrilla = p_id_cuadrilla;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La cuadrilla % no existe', p_id_cuadrilla;
    END IF;

    IF NOT v_disponible THEN
        RAISE EXCEPTION 'La cuadrilla % no está disponible actualmente', p_id_cuadrilla;
    END IF;

    SELECT estado_reporte INTO v_estado_rep
    FROM reporte
    WHERE id_reporte = p_id_reporte;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'El reporte % no existe', p_id_reporte;
    END IF;

    IF v_estado_rep IN ('resuelto', 'cerrado') THEN
        RAISE EXCEPTION 'El reporte % ya está en estado % y no admite nuevas órdenes', p_id_reporte, v_estado_rep;
    END IF;

    INSERT INTO orden_trabajo (id_orden, id_reporte, id_cuadrilla, prioridad, fecha_asignacion)
    VALUES (p_id_orden, p_id_reporte, p_id_cuadrilla, p_prioridad, CURRENT_TIMESTAMP);

    UPDATE reporte
    SET estado_reporte = 'en_proceso'
    WHERE id_reporte = p_id_reporte;

    UPDATE cuadrilla
    SET disponible = FALSE
    WHERE id_cuadrilla = p_id_cuadrilla;
END;
$$;
