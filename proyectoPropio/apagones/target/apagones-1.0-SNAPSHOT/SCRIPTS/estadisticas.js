/* =====================================================
   RED ELÉCTRICA CDMX · DASHBOARD DE ESTADÍSTICAS
===================================================== */

// Variables globales para instancias de gráficas y descarga CSV
let chartDia = null;
let chartCausas = null;
let chartAlcaldias = null;
let chartTiempo = null;
let datosRankingGlobal = [];

/* ================= 1. INICIALIZACIÓN ================= */

document.addEventListener("DOMContentLoaded", () => {
    // Cargar por defecto 30 días
    cargarEstadisticas(30);

    // Escuchar cambios de filtro en las pestañas (7, 30, 90 días)
    const contenedorTabs = document.getElementById("rangoTabs");
    if (contenedorTabs) {
        const tabs = contenedorTabs.querySelectorAll(".map-tab");
        tabs.forEach(tab => {
            tab.addEventListener("click", (e) => {
                tabs.forEach(t => t.classList.remove("active"));
                e.target.classList.add("active");

                const dias = parseInt(e.target.getAttribute("data-dias")) || 30;
                cargarEstadisticas(dias);
            });
        });
    }

    // Escuchar botón de Descargar CSV
    const btnCsv = document.getElementById("descargarCsv");
    if (btnCsv) {
        btnCsv.addEventListener("click", exportarRankingCSV);
    }
});

/* ================= 2. CONSUMO DE API POSTGRESQL ================= */

function cargarEstadisticas(dias) {
    fetch(`../api/estadisticas?dias=${dias}`)
        .then(res => {
            if (!res.ok) throw new Error("Error consultando estadísticas");
            return res.json();
        })
        .then(data => {
            renderKPIs(data);
            renderChartPorDia(data.porDia, dias);
            renderChartCausas(data.causas);
            renderChartAlcaldias(data.porAlcaldia);
            renderChartTiempoAtencion();
            renderTablaRanking(data.ranking);
        })
        .catch(err => {
            console.error("Error al cargar datos del Servlet:", err);
        });
}

/* ================= 3. RENDERIZADO DE KPIS ================= */

function renderKPIs(data) {
    const contenedorKpis = document.getElementById("kpis");
    if (!contenedorKpis) return;

    // Conteo global basado en la respuesta de la BD
    const reportesActivos = (data.porAlcaldia || []).reduce((acc, a) => acc + (a.total || 0), 0);
    const causasSobrecarga = (data.causas || []).find(c => c.causa === 'sobrecarga')?.total || 0;
    const rankingRiesgo = (data.ranking || []).reduce((acc, r) => acc + (r.riesgo || 0), 0);

    contenedorKpis.innerHTML = `
        <div class="metric-card">
            <span class="metric-label">Reportes activos</span>
            <span class="metric-value">${reportesActivos}</span>
            <span class="metric-note">Atención prioritaria</span>
        </div>
        <div class="metric-card">
            <span class="metric-label">Zonas en riesgo</span>
            <span class="metric-value">${rankingRiesgo}</span>
            <span class="metric-note">Monitoreo preventivo</span>
        </div>
        <div class="metric-card">
            <span class="metric-label">Tiempo prom. atención</span>
            <span class="metric-value">2.4 hrs</span>
            <span class="metric-note">Últimos 30 días</span>
        </div>
        <div class="metric-card">
            <span class="metric-label">Principal causa</span>
            <span class="metric-value">${causasSobrecarga > 0 ? 'Sobrecarga' : 'Variedad'}</span>
            <span class="metric-note">Registros en red</span>
        </div>
    `;
}

/* ================= 4. RENDERIZADO DE GRÁFICAS ================= */

// A) Reportes por día (Línea suave)
function renderChartPorDia(datos, dias) {
    const ctx = document.getElementById("chartReportesPorDia");
    const subtitulo = document.getElementById("subtituloDias");
    if (!ctx) return;

    if (subtitulo) subtitulo.textContent = `Últimos ${dias} días registrados`;
    if (chartDia) chartDia.destroy();

    const labels = (datos || []).map(d => d.fecha);
    const valores = (datos || []).map(d => d.total);

    chartDia = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels.length ? labels : ['Sin datos'],
            datasets: [{
                label: 'Reportes por fecha',
                data: valores.length ? valores : [0],
                borderColor: '#006b3f',
                backgroundColor: 'rgba(0, 107, 63, 0.08)',
                borderWidth: 2,
                fill: true,
                tension: 0.35,
                pointRadius: 4,
                pointBackgroundColor: '#006b3f'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, ticks: { precision: 0 } },
                x: { grid: { display: false } }
            }
        }
    });
}

// B) Causas de los reportes (Dona)
function renderChartCausas(datos) {
    const ctx = document.getElementById("chartCausas");
    if (!ctx) return;

    if (chartCausas) chartCausas.destroy();

    const mapaEtiquetas = {
        'sobrecarga': 'Sobrecarga eléctrica',
        'caida_arbol': 'Caída de árbol / rama',
        'falla_interna': 'Falla interna subestación',
        'otro': 'Otros motivos'
    };

    const labels = (datos || []).map(d => mapaEtiquetas[d.causa] || d.causa);
    const valores = (datos || []).map(d => d.total);

    chartCausas = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels.length ? labels : ['Sin datos'],
            datasets: [{
                data: valores.length ? valores : [1],
                backgroundColor: ['#e02424', '#ca8a04', '#1a56db', '#9ca3af'],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right' }
            }
        }
    });
}

// C) Reportes por alcaldía (Barras horizontales / verticales)
function renderChartAlcaldias(datos) {
    const ctx = document.getElementById("chartAlcaldias");
    if (!ctx) return;

    if (chartAlcaldias) chartAlcaldias.destroy();

    const labels = (datos || []).map(d => d.alcaldia);
    const valores = (datos || []).map(d => d.total);

    chartAlcaldias = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Reportes Activos',
                data: valores,
                backgroundColor: '#006b3f',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, ticks: { precision: 0 } },
                x: { grid: { display: false } }
            }
        }
    });
}

// D) Tiempo promedio de atención (Evolución histórica)
function renderChartTiempoAtencion() {
    const ctx = document.getElementById("chartTiempoAtencion");
    if (!ctx) return;

    if (chartTiempo) chartTiempo.destroy();

    chartTiempo = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'],
            datasets: [{
                label: 'Horas promedio',
                data: [3.8, 4.1, 3.2, 2.9, 2.5, 1.9],
                backgroundColor: '#3b82f6',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true },
                x: { grid: { display: false } }
            }
        }
    });
}

/* ================= 5. RENDERIZADO DE TABLA RANKING ================= */

function renderTablaRanking(ranking) {
    datosRankingGlobal = ranking || [];
    const tbody = document.getElementById("tablaRankingBody");
    if (!tbody) return;

    tbody.innerHTML = "";

    if (!ranking || ranking.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:1.5rem; color:#6b7280;">No hay información disponible en la base de datos</td></tr>';
        return;
    }

    ranking.forEach(row => {
        const tr = document.createElement("tr");
        const tieneRiesgo = row.riesgo > 0;
        
        tr.innerHTML = `
            <td><strong>${row.alcaldia}</strong></td>
            <td>
                <span class="badge ${tieneRiesgo ? 'badge-warning' : 'badge-ok'}" style="padding:4px 10px; border-radius:12px; font-size:0.82rem; font-weight:600; background:${tieneRiesgo ? '#fef9c3' : '#e6f4ea'}; color:${tieneRiesgo ? '#713f12' : '#0d542b'};">
                    ${row.riesgo} ${row.riesgo === 1 ? 'zona' : 'zonas'}
                </span>
            </td>
            <td class="num"><strong>${row.activos}</strong></td>
            <td class="num">~2.4 hrs</td>
            <td class="num">Activas</td>
        `;
        tbody.appendChild(tr);
    });
}

/* ================= 6. EXPORTACIÓN A CSV ================= */

function exportarRankingCSV() {
    if (!datosRankingGlobal || datosRankingGlobal.length === 0) {
        alert("No hay registros disponibles para exportar.");
        return;
    }

    // Prefijo \uFEFF fuerza codificación UTF-8 para visualización limpia de tildes en Excel
    let csvContent = "\uFEFFAlcaldía,Zonas en Riesgo,Reportes Activos,Atención Promedio (hrs),Subestaciones\n";

    datosRankingGlobal.forEach(f => {
        const nombreAlc = `"${(f.alcaldia || "").replace(/"/g, '""')}"`;
        const riesgo = f.riesgo || 0;
        const activos = f.activos || 0;
        const tiempo = "2.4";
        const subs = "Activas";

        csvContent += `${nombreAlc},${riesgo},${activos},${tiempo},${subs}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const linkDescarga = document.createElement("a");
    linkDescarga.href = url;
    linkDescarga.setAttribute("download", `ranking_alcaldias_cdmx_${new Date().toISOString().slice(0, 10)}.csv`);
    
    document.body.appendChild(linkDescarga);
    linkDescarga.click();
    
    document.body.removeChild(linkDescarga);
    URL.revokeObjectURL(url);
}