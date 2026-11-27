/* =====================================================
   RED ELÉCTRICA CDMX · CONSULTA INTEGRADA A POSTGRESQL
===================================================== */

let catalogoColonias = [];

/* ================= 1. INICIALIZACIÓN ================= */

document.addEventListener("DOMContentLoaded", () => {
    const selectAlcaldia = document.getElementById("selectAlcaldia") || document.querySelector(".consulta-form select");
    const inputColonia = document.getElementById("inputColonia") || document.querySelector(".consulta-form input");
    const formConsulta = document.getElementById("searchForm") || document.querySelector(".consulta-form");

    // Cargar catálogos iniciales desde PostgreSQL via Servlet
    cargarAlcaldiasBD(selectAlcaldia);
    cargarColoniasBD();

    // 1. Al cambiar la Alcaldía -> Filtra sugerencias en la lista de Colonias
    if (selectAlcaldia) {
        selectAlcaldia.addEventListener("change", () => {
            actualizarDatalistColonias(selectAlcaldia.value);
        });
    }

    // 2. Al escribir una Colonia -> Selecciona automáticamente su Alcaldía
    if (inputColonia) {
        inputColonia.addEventListener("input", () => {
            const textoEscrito = inputColonia.value.trim().toLowerCase();
            const coincidencia = catalogoColonias.find(
                c => c.nombre_Colonia.toLowerCase() === textoEscrito
            );

            if (coincidencia && selectAlcaldia) {
                selectAlcaldia.value = coincidencia.id_Alcaldia;
                actualizarDatalistColonias(coincidencia.id_Alcaldia);
            }
        });
    }

    // 3. Escuchar el envío del formulario al hacer clic en "Consultar"
    if (formConsulta) {
        formConsulta.addEventListener("submit", ejecutarBusquedaBD);
    }

    // 4. Escuchar clics en los botones rápidos ("Prueba con:")
    const botonesPrueba = document.querySelectorAll(".chip-prueba");
    botonesPrueba.forEach(btn => {
        btn.addEventListener("click", () => {
            const valor = btn.getAttribute("data-folio") || btn.textContent.trim();

            if (inputColonia) {
                inputColonia.value = valor;
                // Dispara el filtro bidireccional de la alcaldía
                inputColonia.dispatchEvent(new Event("input"));
            }

            // Ejecuta la búsqueda automáticamente
            ejecutarBusquedaBD();
        });
    });
});

/* ================= 2. CARGAR CATÁLOGOS DE LA BD ================= */

function cargarAlcaldiasBD(selectAlcaldia) {
    if (!selectAlcaldia) return;

    fetch("../api/alcaldias")
        .then(res => res.ok ? res.json() : [])
        .then(alcaldias => {
            selectAlcaldia.innerHTML = '<option value="">Todas las alcaldías</option>';
            alcaldias.forEach(alc => {
                const opt = document.createElement("option");
                opt.value = alc.id_alcaldia !== undefined ? alc.id_alcaldia : alc.id;
                opt.textContent = alc.nombre_alcaldia || alc.nombre;
                selectAlcaldia.appendChild(opt);
            });
        })
        .catch(err => console.error("Error al cargar alcaldías:", err));
}

function cargarColoniasBD() {
    fetch("../api/colonias")
        .then(res => res.ok ? res.json() : [])
        .then(data => {
            catalogoColonias = data;
            actualizarDatalistColonias(""); // Muestra todas al inicio
        })
        .catch(err => console.error("Error al cargar colonias:", err));
}

function actualizarDatalistColonias(idAlcaldiaFiltro) {
    const datalist = document.getElementById("listaColonias");
    if (!datalist) return;

    datalist.innerHTML = "";
    const filtradas = idAlcaldiaFiltro
        ? catalogoColonias.filter(c => String(c.id_Alcaldia) === String(idAlcaldiaFiltro))
        : catalogoColonias;

    filtradas.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.nombre_Colonia;
        datalist.appendChild(opt);
    });
}

/* ================= 3. EJECUTAR BÚSQUEDA Y EVALUAR CASOS ================= */

function ejecutarBusquedaBD(e) {
    if (e) e.preventDefault();

    const inputColonia = document.getElementById("inputColonia") || document.querySelector(".consulta-form input");
    const selectAlcaldia = document.getElementById("selectAlcaldia") || document.querySelector(".consulta-form select");

    const textoColonia = inputColonia ? inputColonia.value.trim() : "";
    const idAlcaldia = selectAlcaldia ? selectAlcaldia.value : "";
    const nombreAlcaldia = (selectAlcaldia && selectAlcaldia.selectedIndex >= 0) 
        ? selectAlcaldia.options[selectAlcaldia.selectedIndex].text 
        : "";

    // Validar si escribió una colonia que no existe en el catálogo (IMAGEN 5)
    if (textoColonia) {
        const existeEnCatalogo = catalogoColonias.some(
            c => c.nombre_Colonia.toLowerCase() === textoColonia.toLowerCase()
        );

        if (!existeEnCatalogo) {
            const sugerencias = catalogoColonias
                .filter(c => !idAlcaldia || String(c.id_Alcaldia) === String(idAlcaldia))
                .slice(0, 2)
                .map(c => c.nombre_Colonia);

            pintarColoniaNoEncontrada(nombreAlcaldia, sugerencias);
            return;
        }
    }

    const busqueda = textoColonia || idAlcaldia;

    if (!busqueda) {
        pintarColoniaNoEncontrada(nombreAlcaldia, []);
        return;
    }

    // Petición al ConsultaServlet en Java
    fetch(`../api/consulta?q=${encodeURIComponent(busqueda)}`)
        .then(res => {
            if (!res.ok) throw new Error("Error en servidor");
            return res.json();
        })
        .then(data => {
            // Colonia sin análisis en BD (IMAGEN 6)
            if (!data || data.length === 0) {
                pintarSinInformacion(textoColonia || "Zona", nombreAlcaldia);
                return;
            }

            // Pinta Operación Normal (Verde), Riesgo (Amarillo) o Apagón (Rojo) (IMÁGENES 2, 3, 4)
            pintarTarjetaResultado(data[0]);
        })
        .catch(err => {
            console.error("Error en consulta:", err);
            // Error de conexión / Servidor caído (IMAGEN 7)
            pintarErrorServidor();
        });
}

/* ================= 4. RENDERIZADO DE RESULTADOS EXISTENTES (IMÁGENES 2, 3, 4) ================= */

function pintarTarjetaResultado(reporteBD) {
    const resultCard = document.getElementById("resultCard") || document.querySelector(".result-card");
    if (!resultCard) return;

    const estatusRaw = (reporteBD.estatus || "normal").toLowerCase();
    
    let estadoClave = "normal";
    if (estatusRaw === "riesgo") {
        estadoClave = "riesgo";
    } else if (["apagon", "registrado", "asignado", "en_proceso"].includes(estatusRaw)) {
        estadoClave = "apagon";
    }

    const coloniaNombre = reporteBD.colonia || "Zona";
    const alcaldiaNombre = reporteBD.alcaldia || "Ciudad de México";
    const fechaAnalisis = reporteBD.fecha_analisis || "Reciente";

    let html = `
        <div class="result-card-box">
            <div class="card-top-bar">
                <span class="card-main-title">Resultado de la consulta</span>
                <span class="badge-colonia-pill">Colonia: ${coloniaNombre}</span>
            </div>

            <div class="card-location-header">
                <div class="location-icon-circle">
                    <i class="fa-solid fa-location-dot"></i>
                </div>
                <div>
                    <h2>${coloniaNombre}</h2>
                    <span class="alcaldia-sub">${alcaldiaNombre}</span>
                </div>
            </div>
    `;

    // 🟢 OPERACIÓN NORMAL (Verde - Imagen 2)
    if (estadoClave === "normal") {
        html += `
            <div class="state-banner banner-normal">
                <div class="state-circle-icon icon-green">
                    <i class="fa-solid fa-check"></i>
                </div>
                <div>
                    <h3>Operación normal</h3>
                    <p>Sin reportes activos ni alertas en el último análisis.</p>
                </div>
            </div>
        `;
    }
    // 🟡 EN RIESGO DE APAGÓN (Amarillo - Imagen 3)
    else if (estadoClave === "riesgo") {
        html += `
            <div class="state-banner banner-riesgo">
                <div class="state-circle-icon icon-yellow">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                </div>
                <div>
                    <h3>En riesgo de apagón</h3>
                    <p>El análisis detectó una condición que podría provocar un apagón en tu zona. Aún no hay un apagón reportado.</p>
                </div>
            </div>

            <div class="motivo-section">
                <span class="motivo-label">Motivo del análisis:</span>
                <span class="chip-motivo">${reporteBD.motivo || "Carga elevada"}</span>
                <p class="motivo-footer-note">Se muestra solo la categoría, sin detalles del equipo.</p>
            </div>
        `;
    }
    // 🔴 APAGÓN REPORTADO + STEPPER (Rojo - Imagen 4)
    else if (estadoClave === "apagon") {
        const etapas = [
            { id: "registrado", nombre: "Reporte registrado" },
            { id: "asignado", nombre: "Cuadrilla asignada" },
            { id: "en_proceso", nombre: "Atención en curso" }
        ];

        const idxValido = Math.max(0, etapas.findIndex(e => e.id === estatusRaw));

        const stepsHtml = etapas.map((etapa, i) => {
            const completado = i <= idxValido;
            return `
                <div class="stepper-step ${completado ? 'completed' : 'pending'}">
                    <div class="step-circle">${completado ? '<i class="fa-solid fa-check"></i>' : ''}</div>
                    <span class="step-name">${etapa.nombre}</span>
                </div>
            `;
        }).join('<div class="stepper-line-connector"></div>');

        html += `
            <div class="state-banner banner-apagon">
                <div class="state-circle-icon icon-red">
                    <i class="fa-solid fa-bolt"></i>
                </div>
                <div>
                    <h3>Apagón reportado</h3>
                    <p>Hay un reporte activo de falla de suministro en tu zona.</p>
                </div>
            </div>

            <div class="stepper-section">
                <h4>Estado de la atención</h4>
                <div class="stepper-track">${stepsHtml}</div>
                <p class="stepper-footer-note">Según el estatus del reporte: registrado, asignado o en proceso. No se muestra hora estimada de restablecimiento.</p>
            </div>
        `;
    }

    html += `
            <div class="card-footer-bar">
                <span><i class="fa-regular fa-clock"></i> Último análisis: ${fechaAnalisis}</span>
                <span>¿Tienes una falla? <a href="https://www.cfe.mx" target="_blank" class="cfe-official-link">Ir al portal oficial de CFE</a></span>
            </div>
        </div>
    `;

    resultCard.innerHTML = html;
}

/* ================= 5. RENDERIZADO DE CASOS ALTERNOS (IMÁGENES 5, 6, 7) ================= */

// IMAGEN 5: Colonia no encontrada
function pintarColoniaNoEncontrada(alcaldiaNombre, sugerencias) {
    const resultCard = document.getElementById("resultCard") || document.querySelector(".result-card");
    if (!resultCard) return;

    const chips = sugerencias.map(s => 
        `<button type="button" class="chip-sug" onclick="aplicarSugerencia('${s}')">${s}</button>`
    ).join("");

    resultCard.innerHTML = `
        <div class="empty-state-card search-state">
            <div class="state-icon-circle icon-search">
                <i class="fa-solid fa-magnifying-glass"></i>
            </div>
            <h2>No encontramos esa colonia en ${alcaldiaNombre || 'la alcaldía elegida'}</h2>
            <p>Revisa que el nombre esté bien escrito o elige otra alcaldía.</p>
            
            ${sugerencias.length > 0 ? `
                <div class="sugerencias-wrapper">
                    <small>¿Quisiste decir...?</small>
                    <div class="chips-container">${chips}</div>
                </div>
            ` : ''}
        </div>
    `;
}

// IMAGEN 6: Sin información de análisis
function pintarSinInformacion(colonia, alcaldia) {
    const resultCard = document.getElementById("resultCard") || document.querySelector(".result-card");
    if (!resultCard) return;

    resultCard.innerHTML = `
        <div class="empty-state-card info-state">
            <div class="state-icon-circle icon-info">
                <i class="fa-solid fa-info"></i>
            </div>
            <span class="tag-zone">Colonia: ${colonia} · ${alcaldia || 'CDMX'}</span>
            <h2>Todavía no tenemos información de análisis para esta zona</h2>
            <p>La colonia existe en el catálogo, pero aún no hay datos de la red para evaluarla. Esto no significa que tenga o no servicio.</p>
            <div class="link-footer">
                ¿Tienes una falla? <a href="https://www.cfe.mx" target="_blank">Ir al portal oficial de CFE</a>
            </div>
        </div>
    `;
}

// IMAGEN 7: Error de servidor o conexión
function pintarErrorServidor() {
    const resultCard = document.getElementById("resultCard") || document.querySelector(".result-card");
    if (!resultCard) return;

    resultCard.innerHTML = `
        <div class="empty-state-card error-state">
            <div class="state-icon-circle icon-danger">
                <i class="fa-solid fa-exclamation"></i>
            </div>
            <h2>No pudimos consultar el estado en este momento</h2>
            <p>Intenta de nuevo en unos minutos. Si el problema continúa, vuelve a consultar más tarde.</p>
            <button type="button" class="btn-primary" onclick="ejecutarBusquedaBD()">
                <i class="fa-solid fa-rotate-right"></i> Reintentar
            </button>
            <small class="footer-note">Si ves cables caídos o hay riesgo inmediato, no te acerques y avisa a CFE.</small>
        </div>
    `;
}

// Auxiliar para hacer clic en las sugerencias generadas dinámicamente
function aplicarSugerencia(nombreColonia) {
    const inputColonia = document.getElementById("inputColonia") || document.querySelector(".consulta-form input");
    if (inputColonia) {
        inputColonia.value = nombreColonia;
        inputColonia.dispatchEvent(new Event("input"));
        ejecutarBusquedaBD();
    }
}