/* =====================================================
   RED ELÉCTRICA CDMX
   Utilidades y componentes compartidos (Global)
===================================================== */

/* ================= MENSAJES TOAST ================= */

function mostrarMensaje(texto) {
    document.querySelectorAll(".toast").forEach(t => t.remove());

    const mensaje = document.createElement("div");
    mensaje.className = "toast";
    mensaje.setAttribute("role", "status");
    mensaje.textContent = texto;

    document.body.appendChild(mensaje);

    requestAnimationFrame(() => mensaje.classList.add("show"));

    setTimeout(() => {
        mensaje.classList.remove("show");
        setTimeout(() => mensaje.remove(), 300);
    }, 2800);
}

/* ================= FORMATO Y SESIÓN ================= */

if (typeof RE === "undefined") window.RE = {};

RE.hace = horas =>
    horas < 1
        ? `hace ${Math.max(1, Math.round(horas * 60))} min`
        : `hace ${horas.toFixed(1).replace(/\.0$/, "")} h`;

RE.badge = nivel =>
    `<span class="badge ${nivel}">${RE.NIVELES[nivel].texto}</span>`;

RE.sesion = () => {
    try { 
        return JSON.parse(sessionStorage.getItem("sesionCFE")); 
    } catch (e) { 
        return null; 
    }
};

/* ================= TARJETA DE ZONA ================= */

RE.zonaCardHTML = function (z, op = {}) {
    const nivel = RE.NIVELES[z.nivel];
    const n = z.reportes.length;
    const rep = z.reportes[0];

    const donde = op.propia
        ? "tu zona"
        : z.tipo === "alcaldia" ? "esta alcaldía" : "esta colonia";

    const mensaje = n === 0
        ? `No hay reportes activos en ${donde}.`
        : `Hay <strong>${n} ${n === 1 ? "reporte" : "reportes"}</strong> ${n === 1 ? "activo" : "activos"} en ${donde}.`;

    return `
        <div class="location-title">
            <div class="location-icon"><i class="fa-solid fa-location-dot"></i></div>
            <div>
                <h3>${RE.esc(z.nombre)}</h3>
                <span>${RE.esc(z.ubicacion)}</span>
            </div>
        </div>

        <div class="risk-status ${z.nivel}">
            <i class="fa-solid ${nivel.icono}"></i>
            <span>${nivel.texto}</span>
        </div>

        <p class="report-message ${z.nivel}">${mensaje}</p>

        <div class="updated">
            <i class="fa-regular fa-clock"></i>
            Actualizado hace ${z.minutos} min
        </div>

        <div class="zone-divider"></div>

        <div class="risk-level">
            <strong>Nivel de riesgo</strong>
            <div class="risk-bar">
                <div class="risk-position ${z.nivel}" style="left:${z.pos}%"></div>
            </div>
            <div class="risk-scale">
                <span>Bajo</span>
                <span>Medio</span>
                <span>Alto</span>
            </div>
        </div>

        <div class="active-report" ${rep ? `data-folio="${rep.folio}"` : ""}>
            <div class="report-icon"><i class="fa-regular fa-clipboard"></i></div>
            <div>
                <strong>${rep ? "Reporte activo" : "Sin reportes activos"}</strong>
                <p>${rep
                    ? `${RE.esc(rep.tipo)}<br>Col. ${RE.esc(rep.colonia)}`
                    : `Operación estable<br>${RE.esc(z.nombre)}`}</p>
            </div>
            <i class="fa-solid fa-chevron-right"></i>
        </div>

        ${op.detalle === false ? "" : `
        <button class="details-button" type="button">
            Ver detalles
            <i class="fa-solid fa-arrow-right"></i>
        </button>`}
    `;
};

/* ================= BUSCADOR CON SUGERENCIAS ================= */

RE.initBuscador = function (form, input, alBuscar) {
    if (!form || !input) return;

    const lista = document.createElement("ul");
    lista.className = "suggest";
    lista.setAttribute("role", "listbox");
    lista.hidden = true;

    form.appendChild(lista);

    let items = [];
    let activo = -1;

    function cerrar() {
        lista.hidden = true;
        activo = -1;
    }

    function marcar() {
        [...lista.children].forEach((li, i) =>
            li.classList.toggle("activo", i === activo)
        );
    }

    function pintar() {
        items = RE.sugerir ? RE.sugerir(input.value) : [];

        if (!items.length) {
            cerrar();
            return;
        }

        lista.innerHTML = items.map((it, i) => `
            <li role="option" data-i="${i}">
                <i class="fa-solid ${it.icono}"></i>
                <span>
                    <strong>${RE.esc(it.label)}</strong>
                    <small>${RE.esc(it.sub)}</small>
                </span>
            </li>
        `).join("");

        activo = -1;
        lista.hidden = false;
    }

    function elegir(item) {
        input.value = item.label;
        cerrar();
        form.requestSubmit();
    }

    input.addEventListener("input", pintar);

    input.addEventListener("focus", () => {
        if (input.value.trim().length >= 2) pintar();
    });

    input.addEventListener("keydown", e => {
        if (lista.hidden) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            activo = (activo + 1) % items.length;
            marcar();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            activo = (activo - 1 + items.length) % items.length;
            marcar();
        } else if (e.key === "Enter" && activo >= 0) {
            e.preventDefault();
            elegir(items[activo]);
        } else if (e.key === "Escape") {
            cerrar();
        }
    });

    lista.addEventListener("mousedown", e => {
        const li = e.target.closest("li");
        if (!li) return;
        e.preventDefault();
        elegir(items[li.dataset.i]);
    });

    document.addEventListener("click", e => {
        if (!form.contains(e.target)) cerrar();
    });

    form.addEventListener("submit", e => {
        e.preventDefault();
        cerrar();
        const texto = input.value.trim();
        if (typeof alBuscar === "function") {
            alBuscar(RE.buscar ? RE.buscar(texto) : null, texto);
        }
    });
};

/* ================= NAVEGACIÓN Y CONTROL DEL MODAL CFE ================= */

document.addEventListener("DOMContentLoaded", () => {

    /* --- Menú Móvil --- */
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");

    if (toggle && menu) {
        toggle.addEventListener("click", () => {
            const abierto = menu.classList.toggle("open");
            toggle.setAttribute("aria-expanded", abierto);
            const icon = toggle.querySelector("i");
            if (icon) icon.className = abierto ? "fa-solid fa-xmark" : "fa-solid fa-bars";
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 800) menu.classList.remove("open");
        });
    }

    /* --- Año en Footer --- */
    const year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    /* --- Elementos del Login y Menú de Cuenta --- */
    const accountBtn = document.querySelector(".account-button");
    const accountMenu = document.getElementById("accountMenu");
    const accountMenuName = document.getElementById("accountMenuName");
    const logoutBtn = document.getElementById("logoutButton");

    const loginModal = document.getElementById("loginModal");
    const loginForm = document.getElementById("loginForm");
    const loginUser = document.getElementById("loginUser");
    const loginPass = document.getElementById("loginPass");
    const loginError = document.getElementById("loginError");
    const loginSubmit = document.getElementById("loginSubmit");
    const togglePass = document.getElementById("togglePass");
    const closeLogin = document.getElementById("closeLogin");

    let intentosFallidos = 0;
    let bloqueadoHasta = 0;
    let verificando = false;

    // Credenciales de demostración
    const USUARIOS_DEMO = [
        { usuario: "cfe1001", password: "demo1234", nombre: "Operador CFE" }
    ];

    function obtenerSesion() {
        return RE.sesion();
    }

    function actualizarBotonCuenta() {
        if (!accountBtn) return;
        const sesion = obtenerSesion();
        const icono = accountBtn.querySelector("i");
        const texto = accountBtn.querySelector("span");

        if (sesion) {
            if (icono) icono.className = "fa-solid fa-user-check";
            if (texto) texto.textContent = sesion.nombre;
            if (accountMenuName) accountMenuName.textContent = sesion.nombre;
        } else {
            if (icono) icono.className = "fa-regular fa-user";
            if (texto) texto.textContent = "Acceso personal CFE";
        }
    }

    function abrirLogin() {
        if (!loginModal) return;
        loginModal.classList.add("open");
        loginModal.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        if (loginUser) setTimeout(() => loginUser.focus(), 50);
    }

    function cerrarLogin() {
        if (!loginModal) return;
        loginModal.classList.remove("open");
        loginModal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        if (loginForm) loginForm.reset();
        mostrarErrorLogin("");
        if (loginPass) loginPass.type = "password";
        if (togglePass) togglePass.innerHTML = '<i class="fa-regular fa-eye"></i>';
        if (accountBtn) accountBtn.focus();
    }

    function mostrarErrorLogin(texto) {
        if (!loginError) return;
        loginError.textContent = texto;
        loginError.classList.toggle("visible", texto !== "");
    }

    /* Eventos del Botón de Cuenta */
    if (accountBtn) {
        accountBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const sesion = obtenerSesion();
            if (sesion) {
                if (accountMenu) accountMenu.classList.toggle("open");
            } else {
                abrirLogin();
            }
        });
    }

    /* Cerrar Modal */
    if (closeLogin) closeLogin.addEventListener("click", cerrarLogin);

    if (loginModal) {
        loginModal.addEventListener("click", (e) => {
            if (e.target === loginModal) cerrarLogin();
        });
    }

    document.addEventListener("keydown", (e) => {
        if (loginModal && loginModal.classList.contains("open")) {
            if (e.key === "Escape") cerrarLogin();
        } else if (accountMenu) {
            accountMenu.classList.remove("open");
        }
    });

    document.addEventListener("click", (e) => {
        if (accountMenu && !accountMenu.contains(e.target)) {
            accountMenu.classList.remove("open");
        }
    });

    /* Ver / Ocultar Contraseña */
    if (togglePass && loginPass) {
        togglePass.addEventListener("click", () => {
            const oculta = loginPass.type === "password";
            loginPass.type = oculta ? "text" : "password";
            togglePass.innerHTML = oculta
                ? '<i class="fa-regular fa-eye-slash"></i>'
                : '<i class="fa-regular fa-eye"></i>';
            loginPass.focus();
        });
    }

    /* Submit de Login */
    if (loginForm) {
        const textoOriginalSubmit = loginSubmit ? loginSubmit.innerHTML : "";

        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            if (verificando) return;

            const restante = Math.ceil((bloqueadoHasta - Date.now()) / 1000);
            if (restante > 0) {
                mostrarErrorLogin(`Demasiados intentos. Intenta de nuevo en ${restante} s.`);
                return;
            }

            const usuario = loginUser ? loginUser.value.trim().toLowerCase() : "";
            const password = loginPass ? loginPass.value : "";

            if (!usuario || !password) {
                mostrarErrorLogin("Escribe tu número de empleado y tu contraseña.");
                return;
            }

            mostrarErrorLogin("");
            verificando = true;
            if (loginSubmit) {
                loginSubmit.disabled = true;
                loginSubmit.innerHTML = 'Verificando <i class="fa-solid fa-spinner fa-spin"></i>';
            }

            setTimeout(() => {
                const encontrado = USUARIOS_DEMO.find(u => u.usuario === usuario && u.password === password);
                verificando = false;

                if (loginSubmit) {
                    loginSubmit.disabled = false;
                    loginSubmit.innerHTML = textoOriginalSubmit;
                }

                if (encontrado) {
                    sessionStorage.setItem("sesionCFE", JSON.stringify({ nombre: encontrado.nombre, rpe: usuario }));
                    intentosFallidos = 0;
                    cerrarLogin();
                    actualizarBotonCuenta();
                    mostrarMensaje(`Bienvenido, ${encontrado.nombre}.`);
                    return;
                }

                intentosFallidos++;
                if (loginPass) {
                    loginPass.value = "";
                    loginPass.focus();
                }

                if (intentosFallidos >= 3) {
                    bloqueadoHasta = Date.now() + 30000;
                    intentosFallidos = 0;
                    mostrarErrorLogin("Demasiados intentos. Intenta de nuevo en 30 s.");
                } else {
                    mostrarErrorLogin("Número de empleado o contraseña incorrectos.");
                }
            }, 800);
        });
    }

    /* Cerrar Sesión */
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            sessionStorage.removeItem("sesionCFE");
            if (accountMenu) accountMenu.classList.remove("open");
            actualizarBotonCuenta();
            mostrarMensaje("Sesión cerrada correctamente.");
        });
    }

    actualizarBotonCuenta();
});