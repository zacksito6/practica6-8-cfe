# Parte 1: Dependencias Funcionales y Normalizacion (Proyecto Propio: Apagones CFE)

## Ejercicio 1.1. Pautas de diseno (Semantica de tuplas y 4 pautas informales)

| Tabla | Semantica ("Cada fila es...") | Pautas informales y evaluacion |
| :--- | :--- | :--- |
| `alcaldia` | Cada fila es una demarcacion territorial oficial de la CDMX identificada por `id_alcaldia`. | Cumple las 4 pautas: semantica clara, sin anomalias, sin nulos ni tuplas espurias. |
| `colonia` | Cada fila es una colonia valida perteneciente a una alcaldia especifica `(id_alcaldia, nombre_colonia)`. | Cumple las 4 pautas: clave compuesta evita homonimos entre alcaldias. |
| `subestacion` | Cada fila es una subestacion electrica de distribucion con su estado operativo y coordenadas. | Cumple las 4 pautas: atributos atomicos y restriccion de dominio en estado. |
| `transformador` | Cada fila es un transformador instalado en una subestacion y colonia especifica. | Cumple las 4 pautas: `fecha_ultimo_mantenimiento` admite NULL valido si es equipo nuevo. |
| `suministro` | Cada fila es un contrato o servicio electrico de 12 digitos alimentado por un transformador. | Cumple las 4 pautas: relacion 1:N limpia sin redundancia. |
| `lectura_carga` | Cada fila es una medicion puntual de demanda (kVA) de un transformador en una marca de tiempo. | Cumple las 4 pautas: entidad debil identificada por `(id_transformador, fecha_hora)`. |
| `cuadrilla` | Cada fila es una brigada operativa de campo con codigo unico y estatus de disponibilidad. | Cumple las 4 pautas: separa atributos multivaluados (telefonos) en tabla hija. |
| `cuadrilla_telefono` | Cada fila es un numero telefonico de contacto asignado a una cuadrilla. | Cumple las 4 pautas: evita grupos repetitivos y nulos por columnas `tel1, tel2`. |
| `tecnico` | Cada fila es un trabajador operativo que puede estar asignado a una cuadrilla con un rol. | Cumple las 4 pautas: admite `id_cuadrilla IS NULL` cuando no esta asignado (con CHECK). |
| `tecnico_especialidad` | Cada fila es una certificacion o especialidad tecnica dominada por un tecnico. | Cumple las 4 pautas: elimina dependencia multivaluada en `tecnico`. |
| `supervisor` | Cada fila es un responsable de calidad encargado de auditar ordenes de trabajo. | Cumple las 4 pautas: catalogo limpio sin redundancias. |
| `reporte` | Cada fila es un incidente de interrupcion o alerta registrado en el sistema. | **Observacion en Pauta 2 y 3:** admite multiples `NULL` en direccion textual (`calle`, `colonia`, `alcaldia`) porque un reporte preventivo o por coordenadas GPS no siempre captura domicilio postal, y si tiene `id_transformador` existe redundancia potencial con la ubicacion del transformador. |
| `reporte_por_servicio` | Cada fila es la especializacion de un reporte originado por un usuario mediante su `numero_servicio`. | Cumple las 4 pautas: evita columnas nulas en reportes que no provienen de un cliente. |
| `reporte_por_ubicacion` | Cada fila es la especializacion de un reporte ciudadano georreferenciado por coordenadas y radio. | Cumple las 4 pautas: evita nulos en reportes por servicio o preventivos. |
| `reporte_preventivo` | Cada fila es la especializacion de una alerta automatica por sobrecarga frente a un umbral. | Cumple las 4 pautas: separa atributos exclusivos de telemetria. |
| `orden_trabajo` | Cada fila es una orden de atencion en campo vinculada a un reporte y asignada a una cuadrilla. | **Observacion en Pauta 3:** presenta `NULL` esperados en `fecha_asignacion`, `fecha_llegada`, `fecha_cierre` y `diagnostico_tecnico` conforme avanza el ciclo de vida de la orden. |
| `auditoria_atencion` | Cada fila es la evaluacion de cumplimiento de SLA realizada por un supervisor sobre una orden. | Cumple las 4 pautas: relacion 1:1 con `orden_trabajo` sin anomalias. |

---

## Ejercicio 1.2. Dependencias Funcionales ($F$), Cierres y Conjunto Minimo ($F_{\min}$)

### 1. Conjunto $F$ derivado de las reglas de negocio
1. **Regla R1 (Identidad territorial):** Cada identificador de alcaldia determina univocamente su nombre oficial, y el nombre oficial no se repite en la entidad:
   * $DF_1: \text{id\_alcaldia} \rightarrow \text{nombre}$
   * $DF_2: \text{nombre} \rightarrow \text{id\_alcaldia}$
2. **Regla R2 (Identificacion de infraestructura):** Cada subestacion tiene nombre, estado y coordenadas unicas; cada transformador tiene numero de serie CFE unico y pertenece a una sola subestacion y colonia:
   * $DF_3: \text{id\_subestacion} \rightarrow \text{nombre, estado\_operativo, latitud, longitud}$
   * $DF_4: \text{id\_transformador} \rightarrow \text{numero\_serie\_cfe, capacidad\_kva, tipo\_instalacion, latitud, longitud, fecha\_ultimo\_mantenimiento, id\_subestacion, id\_alcaldia, nombre\_colonia}$
   * $DF_5: \text{numero\_serie\_cfe} \rightarrow \text{id\_transformador}$
3. **Regla R3 (Suministros y telemetria):** Un numero de servicio de 12 digitos esta conectado a un unico transformador; una lectura queda determinada por el transformador y el instante exacto:
   * $DF_6: \text{numero\_servicio} \rightarrow \text{id\_transformador}$
   * $DF_7: \{\text{id\_transformador, fecha\_hora}\} \rightarrow \text{carga\_kva}$
4. **Regla R4 (Personal operativo):** Cada cuadrilla tiene un codigo institucional unico; cada tecnico tiene nombre, rol y cuadrilla asignada:
   * $DF_8: \text{id\_cuadrilla} \rightarrow \text{codigo\_cuadrilla, zona, estatus\_disponibilidad}$
   * $DF_9: \text{codigo\_cuadrilla} \rightarrow \text{id\_cuadrilla}$
   * $DF_{10}: \text{id\_tecnico} \rightarrow \text{nombre, rol, id\_cuadrilla}$
   * $DF_{11}: \text{id\_supervisor} \rightarrow \text{nombre}$
5. **Regla R5 (Reportes, especializaciones, ordenes y auditorias):** Cada reporte posee `id_reporte` y `folio_institucional` unicos; cada especializacion depende exclusivamente de `id_reporte`; cada orden tiene un unico `id_orden` y cada auditoria evalua una orden unica:
   * $DF_{12}: \text{id\_reporte} \rightarrow \text{folio\_institucional, origen\_reporte, fecha\_hora, tipo\_falla, descripcion, estatus, calle, entre\_calles, codigo\_postal, colonia, alcaldia, entidad, referencias, id\_transformador}$
   * $DF_{13}: \text{folio\_institucional} \rightarrow \text{id\_reporte}$
   * $DF_{14}: \text{id\_reporte} \rightarrow \text{telefono\_contacto, medio\_reporte, numero\_servicio}$ (en `reporte_por_servicio`)
   * $DF_{15}: \text{id\_reporte} \rightarrow \text{latitud, longitud, radio\_afectacion\_m}$ (en `reporte_por_ubicacion`)
   * $DF_{16}: \text{id\_reporte} \rightarrow \text{porcentaje\_carga, umbral\_configurado}$ (en `reporte_preventivo`)
   * $DF_{17}: \text{id\_orden} \rightarrow \text{id\_reporte, prioridad, fecha\_creacion, fecha\_asignacion, fecha\_llegada, fecha\_cierre, diagnostico\_tecnico, id\_cuadrilla}$
   * $DF_{18}: \text{id\_orden} \rightarrow \text{id\_supervisor, fecha\_auditoria, cumplio\_sla}$

### 2. Calculo paso a paso de cierres de atributos para claves candidatas
* **Tabla `transformador`:**
  * Probamos $\{\text{id\_transformador}\}^+$:
    * Paso 0: $\{\text{id\_transformador}\}$
    * Paso 1 (por $DF_4$): $\{\text{id\_transformador, numero\_serie\_cfe, capacidad\_kva, tipo\_instalacion, latitud, longitud, fecha\_ultimo\_mantenimiento, id\_subestacion, id\_alcaldia, nombre\_colonia}\}$ = todos los atributos de `transformador`.
  * Probamos $\{\text{numero\_serie\_cfe}\}^+$:
    * Paso 0: $\{\text{numero\_serie\_cfe}\}$
    * Paso 1 (por $DF_5$): $\{\text{numero\_serie\_cfe, id\_transformador}\}$
    * Paso 2 (por $DF_4$): contiene todos los atributos de `transformador`.
  * **Claves candidatas de `transformador`:** `id_transformador` (PK) y `numero_serie_cfe` (UNIQUE).
* **Tabla `reporte`:**
  * $\{\text{id\_reporte}\}^+$ contiene todos los atributos por $DF_{12}$.
  * $\{\text{folio\_institucional}\}^+ = \{\text{folio\_institucional, id\_reporte}\}$ (por $DF_{13}$) $\rightarrow$ todos los atributos (por $DF_{12}$).
  * **Claves candidatas de `reporte`:** `id_reporte` (PK) y `folio_institucional` (UNIQUE).
* **Tabla `lectura_carga`:**
  * $\{\text{id\_transformador}\}^+ = \{\text{id\_transformador}\}$ (no incluye `fecha_hora` ni `carga_kva`).
  * $\{\text{fecha\_hora}\}^+ = \{\text{fecha\_hora}\}$ (no incluye `id_transformador` ni `carga_kva`).
  * $\{\text{id\_transformador, fecha\_hora}\}^+ = \{\text{id\_transformador, fecha\_hora, carga\_kva}\}$ (por $DF_7$).
  * **Clave candidata unica:** `(id_transformador, fecha_hora)`.

### 3. Reduccion al Conjunto Minimo ($F_{\min}$)
1. **Paso 1 (Lados derechos simples):** Se descomponen dependencias con multiples atributos a la derecha en dependencias atomicas $X \rightarrow A$. Por ejemplo, $DF_8$ se divide en:
   * $\text{id\_cuadrilla} \rightarrow \text{codigo\_cuadrilla}$
   * $\text{id\_cuadrilla} \rightarrow \text{zona}$
   * $\text{id\_cuadrilla} \rightarrow \text{estatus\_disponibilidad}$
2. **Paso 2 (Eliminacion de atributos extranos en lados izquierdos):**
   * La unica dependencia compuesta es $DF_7: \{\text{id\_transformador, fecha\_hora}\} \rightarrow \text{carga\_kva}$.
   * Verificamos si `fecha_hora` es extrano calculando $\{\text{id\_transformador}\}^+_{F - \{DF_7\}} = \{\text{id\_transformador}\}$, que no contiene `carga_kva`.
   * Verificamos si `id_transformador` es extrano calculando $\{\text{fecha\_hora}\}^+_{F - \{DF_7\}} = \{\text{fecha\_hora}\}$, que tampoco contiene `carga_kva`.
   * Conclusion: ningun atributo izquierdo es redundante.
3. **Paso 3 (Eliminacion de dependencias redundantes):**
   * Evaluamos si $\text{numero\_serie\_cfe} \rightarrow \text{capacidad\_kva}$ es redundante frente a $\text{numero\_serie\_cfe} \rightarrow \text{id\_transformador}$ y $\text{id\_transformador} \rightarrow \text{capacidad\_kva}$:
   * Calculamos $\{\text{numero\_serie\_cfe}\}^+_{F'} = \{\text{numero\_serie\_cfe, id\_transformador, capacidad\_kva, \dots}\}$. Como `capacidad_kva` ya pertenece al cierre sin incluir esa dependencia directa, cualquier transitiva desde llaves alternas (`numero_serie_cfe`, `codigo_cuadrilla`, `folio_institucional`) hacia atributos no primos se elimina, dejando unicamente el puente hacia la clave primaria.

### 4. Equivalencia con otro esquema del dominio
Si otro equipo modela la clave primaria de `transformador` usando `numero_serie_cfe` en lugar de `id_transformador` (conjunto $G$), ambos conjuntos son equivalentes ($F^+ = G^+$) porque en $F$ se cumple $\text{numero\_serie\_cfe} \in \{\text{id\_transformador}\}^+$ y en $G$ se cumple $\text{id\_transformador} \in \{\text{numero\_serie\_cfe}\}^+$.

---

## Ejercicio 1.3. Formas Normales y Descomposicion Conservando Datos

### 1. Diagnostico de Formas Normales (1FN, 2FN, 3FN, BCNF)
* **Todas las tablas base del esquema (`alcaldia`, `colonia`, `subestacion`, `transformador`, `suministro`, `lectura_carga`, `cuadrilla`, `cuadrilla_telefono`, `tecnico`, `tecnico_especialidad`, `supervisor`, `reporte_por_servicio`, `reporte_por_ubicacion`, `reporte_preventivo`, `orden_trabajo`, `auditoria_atencion`) se encuentran en BCNF:**
  * **1FN:** Todos los dominios son atomicos y las listas multivaluadas (`cuadrilla_telefono`, `tecnico_especialidad`) estan separadas en tablas propias.
  * **2FN:** En tablas con clave compuesta (`colonia`, `lectura_carga`, `cuadrilla_telefono`, `tecnico_especialidad`), ningun atributo no primo depende parcialmente de un subconjunto de la clave.
  * **3FN y BCNF:** Para toda dependencia funcional no trivial $X \rightarrow A$ dentro de cada tabla, el determinante $X$ es superclave (clave primaria o clave candidata `UNIQUE`).

### 2. Desnormalizacion controlada de dominio y migracion a 3FN/BCNF
Siguiendo la indicacion de la practica para esquemas que ya cumplen 3FN, en la migracion `practica6-8/migraciones/01_normalizacion.sql` se construyo la tabla desnormalizada `registro_plano_atencion` poblada con registros reales de ordenes de trabajo:
* **Esquema desnormalizado:** $R(\text{id\_orden, id\_reporte, folio\_institucional, tipo\_falla, id\_cuadrilla, codigo\_cuadrilla, zona\_cuadrilla, prioridad, diagnostico\_tecnico})$
* **Dependencias que violan 2FN/3FN en $R$:**
  * $DF_{a}: \text{id\_reporte} \rightarrow \text{folio\_institucional, tipo\_falla}$ (dependencia transitiva desde `id_orden`).
  * $DF_{b}: \text{id\_cuadrilla} \rightarrow \text{codigo\_cuadrilla, zona\_cuadrilla}$ (dependencia transitiva desde `id_orden`).
* **Descomposicion en 3FN/BCNF ejecutada por la migracion:**
  * $R_1 = \text{cat\_reporte\_resumen}(\underline{\text{id\_reporte}}, \text{folio\_institucional}, \text{tipo\_falla})$
  * $R_2 = \text{cat\_cuadrilla\_resumen}(\underline{\text{id\_cuadrilla}}, \text{codigo\_cuadrilla}, \text{zona\_cuadrilla})$
  * $R_3 = \text{orden\_normalizada\_3fn}(\underline{\text{id\_orden}}, \text{id\_reporte}, \text{id\_cuadrilla}, \text{prioridad}, \text{diagnostico\_tecnico})$

### 3. Prueba de Reunion sin Perdida y Preservacion de Dependencias
* **Reunion sin perdida (Prueba de atributos comunes):**
  * Entre $R_3$ y $R_1$: $R_3 \cap R_1 = \{\text{id\_reporte}\}$. En $R_1$, $\text{id\_reporte} \rightarrow R_1$ es superclave, por lo que $(R_3 \cap R_1) \rightarrow R_1$ se cumple y la reunion natural $R_3 \bowtie R_1$ no genera tuplas espurias.
  * Entre $(R_3 \bowtie R_1)$ y $R_2$: $(R_3 \cup R_1) \cap R_2 = \{\text{id\_cuadrilla}\}$. En $R_2$, $\text{id\_cuadrilla} \rightarrow R_2$ es superclave, garantizando reunion sin perdida para toda la descomposicion.
* **Preservacion de dependencias:**
  * $F_{R_1} = \{\text{id\_reporte} \rightarrow \text{folio\_institucional, tipo\_falla}\}$
  * $F_{R_2} = \{\text{id\_cuadrilla} \rightarrow \text{codigo\_cuadrilla, zona\_cuadrilla}\}$
  * $F_{R_3} = \{\text{id\_orden} \rightarrow \text{id\_reporte, id\_cuadrilla, prioridad, diagnostico\_tecnico}\}$
  * La union $(F_{R_1} \cup F_{R_2} \cup F_{R_3})^+ = F^+$, por lo que todas las dependencias funcionales se validan localmente sin necesidad de realizar `JOIN` entre tablas.
