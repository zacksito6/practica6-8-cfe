# Consultas en Algebra Relacional y Equivalencia SQL

## 1. Seleccion y Proyeccion de Reportes por Falla de Sobrecarga
* **Algebra Relacional:**
  $$\pi_{\text{id\_reporte}, \text{folio\_institucional}, \text{colonia}, \text{alcaldia}} \left( \sigma_{\text{tipo\_falla} = \text{'sobrecarga'}} (\text{reporte}) \right)$$
* **SQL:**
  ```sql
  SELECT id_reporte, folio_institucional, colonia, alcaldia FROM reporte WHERE tipo_falla = 'sobrecarga';
  ```

## 2. Reunion Natural (Join) entre Reportes y Reportes por Servicio
* **Algebra Relacional:**
  $$\pi_{\text{id\_reporte}, \text{folio\_institucional}, \text{numero\_servicio}, \text{telefono\_contacto}} \left( \text{reporte} \bowtie_{\text{reporte.id\_reporte} = \text{reporte\_por\_servicio.id\_reporte}} \text{reporte\_por\_servicio} \right)$$
* **SQL:**
  ```sql
  SELECT r.id_reporte, r.folio_institucional, s.numero_servicio, s.telefono_contacto FROM reporte r INNER JOIN reporte_por_servicio s USING (id_reporte);
  ```

## 3. Reunion Multiple (Trazabilidad Servicio -> Transformador -> Circuito)
* **Algebra Relacional:**
  $$\pi_{\text{numero\_servicio}, \text{codigo\_transformador}, \text{codigo\_circuito}} \left( \text{servicio\_electrico} \bowtie \text{transformador} \bowtie \text{circuito} \right)$$
* **SQL:**
  ```sql
  SELECT se.numero_servicio, t.codigo_transformador, c.codigo_circuito FROM servicio_electrico se JOIN transformador t USING (id_transformador) JOIN circuito c USING (id_circuito);
  ```

## 4. Agrupacion y Conteo de Reportes por Alcaldia
* **Algebra Relacional:**
  $${}_{\text{alcaldia}}\mathcal{G}_{\text{COUNT}(\text{id\_reporte}) \rightarrow \text{total\_reportes}} (\text{reporte})$$
* **SQL:**
  ```sql
  SELECT alcaldia, COUNT(id_reporte) AS total_reportes FROM reporte GROUP BY alcaldia;
  ```
