/* =====================================================
   RED ELÉCTRICA CDMX
   JavaScript — Pantalla de Inicio (index.html)
===================================================== */

document.addEventListener("DOMContentLoaded", () => {

    const searchForm = document.getElementById("searchForm");
    
    // Si no estamos en la página de inicio (no hay buscador), se detiene la ejecución
    if (!searchForm) return;

    const searchInput = document.getElementById("searchInput");
    const searchButton = searchForm.querySelector("button[type='submit']");
    const zoneName = document.getElementById("zoneName");
    const zoneCity = document.getElementById("zoneCity");
    const zoneCard = document.querySelector(".zone-card");
    const riskStatus = document.querySelector(".risk-status");
    const riskPosition = document.querySelector(".risk-position");
    const reportMessage = document.querySelector(".report-message");
    const updatedLabel = document.querySelector(".updated");
    const activeReport = document.querySelector(".active-report");
    const detailsButton = document.querySelector(".details-button");

    /* ================= DATOS DE DEMOSTRACIÓN ================= */

    const zonas = [
        {
            nombre: "Narvarte Poniente",
            alcaldia: "Benito Juárez",
            mapa: "Benito Juárez",
            riesgo: "Riesgo medio",
            reportes: 1,
            reporte: { titulo: "Falla en línea de distribución", ubicacion: "Col. Narvarte Poniente" },
            claves: ["narvarte poniente", "narvarte", "03020"]
        },
        {
            nombre: "Del Valle Centro",
            alcaldia: "Benito Juárez",
            mapa: "Benito Juárez",
            riesgo: "Riesgo bajo",
            reportes: 0,
            reporte: null,
            claves: ["del valle", "03100"]
        },
        {
            nombre: "Roma Norte",
            alcaldia: "Cuauhtémoc",
            mapa: "Cuauhtémoc",
            riesgo: "Riesgo medio",
            reportes: 2,
            reporte: { titulo: "Variación de voltaje", ubicacion: "Col. Roma Norte" },
            claves: ["roma norte", "roma", "06700"]
        },
        {
            nombre: "Condesa",
            alcaldia: "Cuauhtémoc",
            mapa: "Cuauhtémoc",
            riesgo: "Riesgo bajo",
            reportes: 0,
            reporte: null,
            claves: ["condesa", "06140"]
        },
        {
            nombre: "Coyoacán Centro",
            alcaldia: "Coyoacán",
            mapa: "Coyoacán",
            riesgo: "Riesgo bajo",
            reportes: 0,
            reporte: null,
            claves: ["coyoacan centro", "04000"]
        },
        {
            nombre: "Benito Juárez",
            alcaldia: "Ciudad de México",
            mapa: "Benito Juárez",
            riesgo: "Riesgo medio",
            reportes: 3,
            reporte: { titulo: "Falla en línea de distribución", ubicacion: "Col. Narvarte Poniente" },
            claves: ["benito juarez"]
        },
        {
            nombre: "Coyoacán",
            alcaldia: "Ciudad de México",
            mapa: "Coyoacán",
            riesgo: "Riesgo bajo",
            reportes: 1,
            reporte: { titulo: "Mantenimiento programado", ubicacion: "Col. Santo Domingo" },
            claves: ["coyoacan"]
        },
        {
            nombre: "Iztapalapa",
            alcaldia: "Ciudad de México",
            mapa: "Iztapalapa",
            riesgo: "Riesgo alto",
            reportes: 8,
            reporte: { titulo: "Sobrecarga en transformador", ubicacion: "Col. Santa Martha Acatitla" },
            claves: ["iztapalapa"]
        },
        {
            nombre: "Tlalpan",
            alcaldia: "Ciudad de México",
            mapa: "Tlalpan",
            riesgo: "Riesgo bajo",
            reportes: 1,
            reporte: { titulo: "Mantenimiento programado", ubicacion: "Col. Tlalpan Centro" },
            claves: ["tlalpan"]
        },
        {
            nombre: "Cuauhtémoc",
            alcaldia: "Ciudad de México",
            mapa: "Cuauhtémoc",
            riesgo: "Riesgo medio",
            reportes: 4,
            reporte: { titulo: "Variación de voltaje", ubicacion: "Col. Roma Norte" },
            claves: ["cuauhtemoc"]
        },
        {
            nombre: "Gustavo A. Madero",
            alcaldia: "Ciudad de México",
            mapa: "Gustavo A. Madero",
            riesgo: "Riesgo alto",
            reportes: 6,
            reporte: { titulo: "Corte por falla en subestación", ubicacion: "Col. Lindavista" },
            claves: ["gustavo a madero", "gustavo madero"]
        },
        {
            nombre: "Azcapotzalco",
            alcaldia: "Ciudad de México",
            mapa: "Azcapotzalco",
            riesgo: "Riesgo bajo",
            reportes: 0,
            reporte: null,
            claves: ["azcapotzalco"]
        },
        {
            nombre: "Miguel Hidalgo",
            alcaldia: "Ciudad de México",
            mapa: "Miguel Hidalgo",
            riesgo: "Riesgo medio",
            reportes: 2,
            reporte: { titulo: "Variación de voltaje", ubicacion: "Col. Anáhuac" },
            claves: ["miguel hidalgo"]
        },
        {
            nombre: "Venustiano Carranza",
            alcaldia: "Ciudad de México",
            mapa: "Venustiano Carranza",
            riesgo: "Riesgo bajo",
            reportes: 0,
            reporte: null,
            claves: ["venustiano carranza"]
        }
    ];

    const estilosRiesgo = {
        "Riesgo alto": { fondo: "#ffebec", texto: "#c83238", posicion: "88%", icono: "fa-solid fa-triangle-exclamation" },
        "Riesgo medio": { fondo: "#fff5dc", texto: "#a36d00", posicion: "58%", icono: "fa-solid fa-triangle-exclamation" },
        "Riesgo bajo": { fondo: "#dff4e9", texto: "#087443", posicion: "18%", icono: "fa-solid fa-circle-check" },
        "Riesgo no disponible": { fondo: "#eef1ef", texto: "#718078", posicion: "50%", icono: "fa-solid fa-circle-question" }
    };

    let zonaActual = zonas[0];
    let consultando = false;

    /* ================= UTILIDADES ================= */

    function normalizar(texto) {
        return texto
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[.,;:]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function buscarZona(texto) {
        for (const zona of zonas) {
            for (const clave of zona.claves) {
                if (texto.includes(clave)) return zona;
            }
        }
        if (texto.length >= 3) {
            for (const zona of zonas) {
                for (const clave of zona.claves) {
                    if (clave.includes(texto)) return zona;
                }
            }
        }
        return null;
    }

    /* ================= BUSCADOR ================= */

    const textoBoton = searchButton ? searchButton.innerHTML : "";

    function iniciarCarga() {
        if (!searchButton) return;
        consultando = true;
        searchButton.disabled = true;
        searchButton.style.opacity = ".8";
        searchButton.style.cursor = "wait";
        searchButton.innerHTML = 'Consultando <i class="fa-solid fa-spinner fa-spin"></i>';
    }

    function terminarCarga() {
        if (!searchButton) return;
        consultando = false;
        searchButton.disabled = false;
        searchButton.style.opacity = "";
        searchButton.style.cursor = "";
        searchButton.innerHTML = textoBoton;
    }

    searchForm.addEventListener("submit", function(event) {
        event.preventDefault();
        if (consultando || !searchInput) return;

        const textoOriginal = searchInput.value.trim();
        const texto = normalizar(textoOriginal);

        if (texto === "") {
            mostrarMensaje("Escribe una colonia, alcaldía o código postal para realizar la consulta.");
            searchInput.focus();
            return;
        }

        iniciarCarga();

        setTimeout(() => {
            ejecutarConsulta(textoOriginal, texto);
            terminarCarga();
        }, 700);
    });

    function ejecutarConsulta(textoOriginal, texto) {
        if (/^\d{12}$/.test(texto.replace(/\s/g, ""))) {
            mostrarMensaje("La consulta por número de servicio aún no está disponible. Prueba con colonia, alcaldía o código postal.");
            return;
        }

        const resultado = buscarZona(texto);

        if (resultado) {
            actualizarZona(resultado);
            mostrarMensaje(`Consulta realizada: ${resultado.nombre}.`);
        } else {
            actualizarZona({
                nombre: textoOriginal,
                alcaldia: "Ciudad de México",
                mapa: "",
                riesgo: "Riesgo no disponible",
                reportes: null,
                reporte: null
            });
            mostrarMensaje("No encontramos información específica. Mostrando una consulta informativa.");
        }

        if (zoneCard) {
            zoneCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }

    /* ================= SUGERENCIAS ================= */

    document.querySelectorAll(".search-suggestions button").forEach(boton => {
        boton.addEventListener("click", () => {
            if (searchInput) searchInput.value = boton.dataset.consulta;
            searchForm.requestSubmit();
        });
    });

    /* ================= ACTUALIZAR ZONA ================= */

    function actualizarZona(zona) {
        zonaActual = zona;
        const estilo = estilosRiesgo[zona.riesgo] || estilosRiesgo["Riesgo no disponible"];

        if (zoneName) zoneName.textContent = zona.nombre;
        if (zoneCity) zoneCity.textContent = zona.alcaldia;

        if (riskStatus) {
            riskStatus.style.background = estilo.fondo;
            riskStatus.style.color = estilo.texto;
            const icon = riskStatus.querySelector("i");
            if (icon) icon.className = estilo.icono;
            const span = riskStatus.querySelector("span");
            if (span) span.textContent = zona.riesgo;
        }

        if (riskPosition) riskPosition.style.left = estilo.posicion;

        if (reportMessage) {
            if (zona.reportes === null) {
                reportMessage.textContent = "No hay información de reportes para esta zona.";
            } else if (zona.reportes === 0) {
                reportMessage.textContent = "No hay reportes activos en tu zona.";
            } else {
                const palabra = zona.reportes === 1 ? "reporte" : "reportes";
                const verbo = zona.reportes === 1 ? "activo" : "activos";
                reportMessage.innerHTML = `Hay <strong style="color:${estilo.texto}">${zona.reportes} ${palabra}</strong> ${verbo} en tu zona.`;
            }
        }

        if (updatedLabel) {
            const hora = new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
            updatedLabel.innerHTML = `<i class="fa-regular fa-clock"></i> Actualizado a las ${hora}`;
        }

        if (activeReport) {
            if (zona.reporte) {
                activeReport.style.display = "";
                const p = activeReport.querySelector("p");
                if (p) p.innerHTML = `${zona.reporte.titulo}<br>${zona.reporte.ubicacion}`;
            } else {
                activeReport.style.display = "none";
            }
        }

        resaltarAlcaldia(zona.mapa);

        if (zoneCard && zoneCard.animate) {
            zoneCard.animate(
                [{ transform: "scale(.98)", opacity: ".5" }, { transform: "scale(1)", opacity: "1" }],
                { duration: 300, easing: "ease-out" }
            );
        }
    }

    function resaltarAlcaldia(alcaldia) {
        const etiquetas = document.querySelectorAll(".map-label");
        const buscada = normalizar(alcaldia || "");

        etiquetas.forEach(etiqueta => {
            const coincide = buscada !== "" && normalizar(etiqueta.textContent) === buscada;
            etiqueta.classList.toggle("label-active", coincide);
        });
    }

    /* ================= MAPA Y MARCADORES ================= */

    document.querySelectorAll(".map-tab").forEach(tab => {
        tab.addEventListener("click", function() {
            document.querySelectorAll(".map-tab").forEach(item => item.classList.remove("active"));
            this.classList.add("active");
            mostrarMensaje(`Vista "${this.textContent.trim()}" seleccionada.`);
        });
    });

    document.querySelectorAll(".map-controls button").forEach((button, index) => {
        button.addEventListener("click", () => {
            if (index === 0) mostrarMensaje("Acercando mapa...");
            else if (index === 1) mostrarMensaje("Alejando mapa...");
            else mostrarMensaje("Centrando mapa en tu ubicación.");
        });
    });

    document.querySelectorAll(".map-pin").forEach(marker => {
        marker.addEventListener("click", () => {
            if (marker.animate) {
                marker.animate(
                    [{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }],
                    { duration: 350 }
                );
            }
            mostrarMensaje("Incidencia seleccionada en el mapa.");
        });
    });

    if (detailsButton) {
        detailsButton.addEventListener("click", () => {
            if (zonaActual.reporte) {
                mostrarMensaje(`Abriendo detalles: ${zonaActual.reporte.titulo}...`);
            } else {
                mostrarMensaje("No hay reportes activos en esta zona.");
            }
        });
    }

    resaltarAlcaldia(zonaActual.mapa);
});