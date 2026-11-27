# Plataforma de Monitoreo de Infraestructura Electrica y Gestion de Reportes de Apagones (CFE)

Segunda entrega de la asignatura de **Bases de Datos** (ESCOM - IPN).

## Enlaces de los Repositorios y Despliegue
* **Proyecto Propio (Apagones CFE):** https://github.com/arianaSilva-dev/segunda_Entrega
* **Fork del Proyecto Asignado (Sismos):** https://github.com/zacksito6/Seismic_Data_Geosciences
* **Version Estatica Publicada (GitHub Pages):** https://zacksito6.github.io/Seismic_Data_Geosciences/

## Ejecucion Local con Docker Compose (Proyecto Propio)
1. Levantar PostgreSQL 16 y Payara Server 5: `docker compose -f proyectoPropio/docker-compose.yml up -d`
2. Acceder al formulario web: `http://localhost:8080/apagones/registro.html`

## Entregables Incluidos
* `proyectoPropio/docker-compose.yml`: Orquestacion de contenedores `cfe_postgres` y `cfe_web`.
* `proyectoPropio/apagones/src/main/webapp/registro.html` y `RegistroReporteServlet.java`: Interfaz web y Servlet transaccional para insercion en `reporte` y `reporte_por_servicio`.
* `normalizacion.md`: Analisis formal de 1FN, 2FN, 3FN y FNBC.
* `algebra.md`: Expresiones de algebra relacional y su traduccion a SQL.
