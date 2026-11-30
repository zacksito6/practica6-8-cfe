# Ejercicio 1.4. El Almacen Asignado Frente a las Formas Normales

## 1. Analisis del esquema dimensional del proyecto asignado (Observatorio Sismico)
El sistema asignado (`Seismic_Data_Geosciences`) modela eventos sismicos y observaciones geofisicas mediante una estructura analitica donde los atributos descriptivos de red, estacion, region geologica y catalogos instrumentales se consolidan en tablas anchas (esquema estrella / vista analitica desnormalizada) para consultas de lectura intensiva y visualizacion cientifica.

| Componente / Dimension | Forma Normal Actual | Dependencia Transitiva Conservada | Beneficio Analitico (Que gana el almacen) |
| :--- | :--- | :--- | :--- |
| **Dimension Ubicacion / Region Sismica** (`region`, `subregion`, `placa_tectonica`, `pais`) | **2FN** (viola 3FN) | $\text{id\_ubicacion} \rightarrow \text{subregion} \rightarrow \text{region} \rightarrow \text{placa\_tectonica}$ | Evita realizar 3 o 4 reuniones (`JOIN`) jerarquicas cada vez que un investigador filtra sismos por placa tectonica o macro-region. |
| **Dimension Estacion / Red Geofisica** (`codigo_estacion`, `nombre_red`, `agencia_operadora`, `tipo_sensor`) | **2FN** (viola 3FN) | $\text{codigo\_estacion} \rightarrow \text{nombre\_red} \rightarrow \text{agencia\_operadora}$ | Permite agrupar series de tiempo y formas de onda directamente por agencia o red sin consultar catalogos externos. |
| **Tabla de Hechos / Eventos Catalogados** (`id_evento`, `tiempo_origen`, `magnitud`, `tipo_magnitud`, `profundidad`, `catalogo_fuente`) | **2FN / 3FN parcial** | $\text{id\_evento} \rightarrow \text{catalogo\_fuente} \rightarrow \text{metodologia\_calculo}$ | Acelera consultas de agregacion espacial y temporal sobre miles de registros historicos en el navegador (`sql.js`). |

## 2. Cuando conviene desnormalizar y que vigilar en el proyecto propio (Apagones CFE)
Conviene desnormalizar unicamente en cargas de trabajo **OLAP / analiticas de solo lectura** (tableros gerenciales, reportes historicos de tiempos de atencion o mapas de calor de fallas por alcaldia) donde el costo de multiples `JOIN` degrada el tiempo de respuesta y los datos historicos ya cerrados no sufren actualizaciones frecuentes.

Si aplicaramos desnormalizacion en nuestro proyecto propio de **Apagones CFE** (por ejemplo, manteniendo `alcaldia` y `colonia` duplicados dentro de `reporte` junto con `id_transformador`), deberiamos vigilar tres riesgos criticos:
1. **Anomalias de actualizacion:** Si se corrige la asignacion territorial de un transformador o cambia el nombre estandarizado de una colonia, los reportes historicos desnormalizados quedarian desincronizados respecto al catalogo `colonia`.
2. **Inconsistencia por captura manual:** Sin llaves foraneas compuestas estrictas, un operador podria capturar `alcaldia = 'Iztapalapa'` en un reporte vinculado a un transformador ubicado en `Gustavo A. Madero`.
3. **Mecanismos de control obligatorios:** Habria que implementar **triggers `BEFORE INSERT OR UPDATE`** en PostgreSQL o vistas materializadas (`MATERIALIZED VIEW`) refrescadas periodicamente para que las tablas transaccionales permanezcan en **BCNF** mientras los tableros consultan la capa pre-agregada.
