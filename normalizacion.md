# Normalización del Esquema Relacional (cfe)

## 1. Primera Forma Normal (1FN)
Todas las tablas del esquema cumplen con **1FN** al contar con llaves primarias definidas y atributos atómicos (sin grupos repetitivos ni arreglos multivaluados):
* **Jerarquía de Reportes:** eporte(id_reporte, ...) separa sus subtipos especializados en relaciones independientes (eporte_por_servicio, eporte_por_ubicacion, eporte_preventivo) vinculadas mediante llaves primarias/foráneas 1:1.
* **Catálogos e Infraestructura:** subestacion, circuito, 	ransformador, servicio_electrico y cuadrilla almacenan un único valor escalar por celda.

## 2. Segunda Forma Normal (2FN)
Todas las tablas están en **2FN** porque no existen dependencias funcionales parciales respecto a una llave primaria compuesta:
* Las entidades principales utilizan llaves primarias simples (id_reporte, id_transformador, 
umero_servicio, id_cuadrilla, id_incidencia).
* En la tabla asociativa incidencia_reporte(id_incidencia, id_reporte, fecha_vinculacion, es_reporte_principal), los atributos no primos dependen de la llave compuesta completa (la relación específica entre una incidencia y un reporte), no de una sola parte de ella.

## 3. Tercera Forma Normal (3FN) y Forma Normal de Boyce-Codd (FNBC)
El esquema alcanza **3FN / FNBC** al eliminar dependencias transitivas entre atributos no primos y garantizar que todo determinante funcional sea una superllave:
* **Jerarquía eléctrica:** servicio_electrico referencia únicamente a id_transformador, el cual a su vez referencia a id_circuito, y este a id_subestacion. Los datos de capacidad o nombre de subestación no se duplican en eporte ni en servicio_electrico.
* **Atención operativa:** orden_trabajo referencia a id_incidencia y id_cuadrilla, evitando repetir datos de contacto o especialidad de la cuadrilla en cada orden.
