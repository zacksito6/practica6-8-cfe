# Cuestionario SQL (Preguntas 21 a 40) — Proyecto Sistema de Gestión de Apagones CFE

21. **¿En qué orden lógico evalúa el motor SQL las cláusulas de una consulta (`SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`) y por qué un alias definido en `SELECT` no puede usarse en `WHERE`?**
    El orden lógico de evaluación es: `FROM` (incluidos los `JOIN`) $\rightarrow$ `WHERE` $\rightarrow$ `GROUP BY` $\rightarrow$ `HAVING` $\rightarrow$ `SELECT` $\rightarrow$ `DISTINCT` $\rightarrow$ `ORDER BY` $\rightarrow$ `LIMIT`. Un alias declarado en `SELECT` no puede usarse en `WHERE` porque `WHERE` filtra renglones antes de que `SELECT` proyecte y nombre las expresiones; en cambio, `ORDER BY` se evalúa después de `SELECT` y sí reconoce dichos alias.

22. **¿Cuál es la diferencia semántica y de desempeño entre `INNER JOIN`, `LEFT JOIN` y `FULL OUTER JOIN` en un esquema normalizado?**
    `INNER JOIN` devuelve únicamente pares con coincidencia en ambas tablas; `LEFT JOIN` conserva todas las filas de la tabla izquierda rellenando con `NULL` la derecha cuando no hay correspondencia (útil para detectar entidades sin actividad, como supervisores sin auditorías); `FULL OUTER JOIN` conserva filas sin pareja de ambos lados. En costo, `INNER JOIN` permite al optimizador reordenar libremente las tablas y aplicar filtros antes de reunir, mientras `LEFT` y `FULL` restringen el orden de ejecución.

23. **¿Por qué `WHERE columna = NULL` nunca devuelve renglones en SQL y cuál es la forma correcta de evaluar valores desconocidos bajo lógica trivaluada?**
    En lógica trivaluada (`TRUE`, `FALSE`, `UNKNOWN`), cualquier comparación aritmética o de igualdad con `NULL` evalúa a `UNKNOWN`, y `WHERE` descarta todo renglón que no sea estrictamente `TRUE`. La forma correcta es emplear los predicados `IS NULL` o `IS NOT NULL` (o `IS NOT DISTINCT FROM` para comparar dos columnas anulables).

24. **¿Qué diferencia existe entre `WHERE` y `HAVING` cuando se utilizan funciones de agregación (`COUNT`, `SUM`, `AVG`)?**
    `WHERE` filtra filas individuales antes de agruparlas y no admite funciones de agregación; `HAVING` filtra grupos ya formados después de `GROUP BY` y sí evalúa predicados sobre agregados (por ejemplo, `HAVING COUNT(rat.id_reporte) > 1`).

25. **¿En qué casos `COUNT(*)` arroja un resultado distinto a `COUNT(columna)` y cómo trata `AVG(columna)` los valores `NULL`?**
    `COUNT(*)` cuenta todas las filas del grupo sin importar si tienen valores nulos, mientras que `COUNT(columna)` ignora las filas donde dicha columna es `NULL`. De igual manera, `AVG(columna)` promedia únicamente los valores no nulos (dividiendo la suma entre `COUNT(columna)`, no entre `COUNT(*)`).

26. **¿Por qué una consulta con `NOT IN (subconsulta)` puede devolver cero renglones si la subconsulta retorna al menos un `NULL`, y cómo lo resuelve `NOT EXISTS`?**
    `x NOT IN (a, NULL)` equivale a `x <> a AND x <> NULL`, lo cual evalúa a `UNKNOWN` para cualquier `x`, vaciando el resultado completo. `NOT EXISTS` evalúa exclusivamente la existencia booleana de filas correlacionadas (`TRUE` o `FALSE`), por lo que no se contamina con valores `NULL`.

27. **¿Qué es una subconsulta correlacionada y en qué se diferencia de una subconsulta escalar no correlacionada?**
    Una subconsulta no correlacionada se ejecuta una sola vez de manera independiente antes de la consulta externa. Una subconsulta correlacionada referencia columnas de la consulta externa (por ejemplo, `WHERE t2.id_subestacion = t1.id_subestacion`), por lo que conceptualmente se evalúa por cada renglón candidato de la consulta principal.

28. **¿Qué ventajas aportan las Expresiones de Tabla Común (`WITH` / CTE) frente a subconsultas anidadas profundas y qué ocurre con `WITH RECURSIVE`?**
    Las CTEs dividen consultas complejas en pasos nombrados y legibles, evitan duplicar subconsultas repetidas y facilitan el mantenimiento. `WITH RECURSIVE` permite recorrer jerarquías o grafos (como árboles de circuitos eléctricos o subestaciones) mediante un miembro ancla y un miembro recursivo unidos por `UNION ALL`.

29. **¿Qué diferencia existe entre `UNION` y `UNION ALL`, y qué requisitos deben cumplir las consultas participantes en `UNION`, `INTERSECT` y `EXCEPT`?**
    `UNION` elimina renglones duplicados (requiriendo ordenamiento o hash adicional), mientras que `UNION ALL` concatena todos los resultados conservando duplicados y con menor costo. Todas las ramas de `UNION`, `INTERSECT` y `EXCEPT` deben tener exactamente el mismo número de columnas y tipos de datos compatibles posicionalmente.

30. **¿Cómo se implementa la operación de división relacional («para todos») en SQL estándar si no existe un operador `DIVIDE BY`?**
    Mediante doble negación con `NOT EXISTS`: se seleccionan las entidades para las cuales **no existe** ningún elemento del divisor que **no esté** relacionado con dicha entidad.

31. **¿Qué diferencia hay entre `DELETE`, `TRUNCATE` y `DROP TABLE` respecto a registro en bitácora (WAL), activación de disparadores y recuperación mediante `ROLLBACK`?**
    `DELETE` borra renglón por renglón, registra cada eliminación en el WAL, dispara triggers `FOR EACH ROW` y es reversible con `ROLLBACK`. `TRUNCATE` vacía la tabla entera desasignando páginas rápidamente, no dispara triggers por fila (solo `FOR EACH STATEMENT`) y en PostgreSQL es transaccional (`ROLLBACK` lo revierte). `DROP TABLE` elimina tanto los datos como la definición del catálogo del sistema.

32. **¿Qué garantiza cada propiedad ACID (`Atomicidad`, `Consistencia`, `Aislamiento`, `Durabilidad`) dentro de una transacción `BEGIN ... COMMIT`?**
    * **Atomicidad:** Todas las operaciones de la transacción se confirman juntas (`COMMIT`) o se deshacen por completo (`ROLLBACK`).
    * **Consistencia:** La base transita de un estado válido a otro cumpliendo todas las restricciones (`PK`, `FK`, `CHECK`, `UNIQUE`, triggers).
    * **Aislamiento:** Las transacciones concurrentes no interfieren entre sí según el nivel de aislamiento configurado.
    * **Durabilidad:** Una vez confirmado el `COMMIT`, los cambios persisten en almacenamiento no volátil (WAL) incluso ante un corte de energía.

33. **¿Qué anomalías de concurrencia (`Dirty Read`, `Non-Repeatable Read`, `Phantom Read`) previenen los niveles de aislamiento `READ COMMITTED`, `REPEATABLE READ` y `SERIALIZABLE` en PostgreSQL?**
    En PostgreSQL, `READ COMMITTED` evita lecturas sucias (*Dirty Reads*); `REPEATABLE READ` evita además lecturas no repetibles (*Non-Repeatable Reads*) y lecturas fantasma (*Phantom Reads*) gracias a *Snapshot Isolation*; y `SERIALIZABLE` (SSI) garantiza equivalencia total con una ejecución secuencial evitando anomalías de serialización.

34. **¿Qué condiciones debe cumplir una vista (`CREATE VIEW`) para ser directamente actualizable (`INSERT`/`UPDATE`/`DELETE`) sin necesidad de disparadores `INSTEAD OF`?**
    Según el estándar SQL y PostgreSQL, la vista debe consultar una única tabla base en su `FROM`, no contener `GROUP BY`, `HAVING`, `DISTINCT`, funciones de agregación, funciones de ventana ni operadores de conjuntos (`UNION`/`INTERSECT`/`EXCEPT`), y las columnas modificadas deben mapearse directamente a columnas de la tabla subyacente.

35. **¿Cómo funcionan los índices B-Tree y por qué un índice compuesto `(a, b)` acelera filtros sobre `a` y sobre `(a, b)`, pero generalmente no sobre `b` por sí solo?**
    Un B-Tree mantiene las claves ordenadas jerárquicamente; en un índice compuesto `(a, b)`, las entradas se ordenan primero por `a` y, dentro de cada valor de `a`, por `b`. Por ello, buscar solo por `a` o por `(a, b)` recorre un rango contiguo del árbol, mientras que filtrar únicamente por `b` obliga a explorar múltiples subárboles dispersos.

36. **¿Cuándo conviene crear un índice parcial (`CREATE INDEX ... WHERE condicion`) o un índice GIN frente a un B-Tree tradicional?**
    Un índice parcial conviene cuando las consultas frecuentes filtran siempre un subconjunto pequeño y estable de filas (por ejemplo, `WHERE estado_reporte = 'abierto'`), reduciendo tamaño en disco y costo de escritura. Un índice GIN se emplea para valores compuestos como arreglos, documentos `JSONB` o búsqueda de texto completo (`tsvector`).

37. **¿Qué diferencia existe entre `EXPLAIN` y `EXPLAIN (ANALYZE, BUFFERS)`, y qué indican `Seq Scan`, `Index Scan` y `Bitmap Heap Scan`?**
    `EXPLAIN` muestra únicamente el plan estimado por el optimizador sin ejecutar la consulta; `EXPLAIN (ANALYZE, BUFFERS)` ejecuta realmente la sentencia midiendo tiempos reales, filas procesadas y bloques leídos de caché/disco. `Seq Scan` lee secuencialmente toda la tabla; `Index Scan` lee el índice y recupera las filas una a una; `Bitmap Heap Scan` marca primero en un mapa de bits todas las páginas coincidentes en el índice y luego las lee ordenadamente del disco.

38. **¿Qué diferencia existe entre un disparador (`TRIGGER`) ejecutado `BEFORE` frente a `AFTER`, y entre `FOR EACH ROW` frente a `FOR EACH STATEMENT`?**
    Un trigger `BEFORE` se ejecuta antes de escribir el renglón en disco, permitiendo validar o modificar valores de `NEW` sin causar una segunda escritura; un trigger `AFTER` se ejecuta cuando el cambio ya ocurrió y las restricciones fueron verificadas, ideal para auditar en bitácoras o actualizar tablas relacionadas. `FOR EACH ROW` se dispara una vez por cada tupla afectada; `FOR EACH STATEMENT` se ejecuta una sola vez por sentencia SQL ejecutada, incluso si afecta cero filas.

39. **¿Qué diferencias fundamentales existen entre una función (`CREATE FUNCTION`) y un procedimiento almacenado (`CREATE PROCEDURE` invocado con `CALL`) en PostgreSQL?**
    Una función debe devolver un valor (o `VOID`), puede invocarse dentro de expresiones `SELECT`/`WHERE` y no puede controlar transacciones internas (`COMMIT`/`ROLLBACK`). Un procedimiento almacenado se invoca mediante `CALL`, no retorna valores escalares directamente (salvo parámetros `INOUT`) y sí puede confirmar o revertir transacciones internamente.

40. **¿Por qué parametrizar consultas (prepared statements / parámetros `$1, $2`) y aplicar el principio de mínimo privilegio (`GRANT` / `REVOKE`) protegen contra inyección SQL y exposición de datos?**
    Las consultas parametrizadas separan estrictamente el código SQL de los datos enviados por el usuario, impidiendo que entradas maliciosas alteren la estructura sintáctica de la consulta. El principio de mínimo privilegio limita cada rol de aplicación exclusivamente a las vistas y procedimientos necesarios, evitando lectura o borrado masivo de tablas base aun si una credencial queda comprometida.
