/* =====================================================
   RED ELÉCTRICA CDMX
   JavaScript — Acceso personal CFE
   (requiere data.js y common.js)
===================================================== */

(function () {

    const $ = s => document.querySelector(s);

    const MODO_DEMO = false;
    const MAX_INTENTOS = 5;
    const BLOQUEO_SEG = 30;

    const form = $("#loginForm");
    const rpe = $("#rpe");
    const pass = $("#password");
    const alerta = $("#loginAlert");
    const boton = $("#btnLogin");

    let intentos = 0;

    if (!MODO_DEMO && $("#demoBox")) $("#demoBox").remove();

    /* RPE recordado */
    const recordado = RE.store.get("re_rpe", "");
    if (recordado) {
        rpe.value = recordado;
        $("#recordar").checked = true;
    }

    /* Sesión ya iniciada */
    function pintarSesion() {
        const s = RE.sesion();
        $("#sesionActiva").hidden = !s;
        if (s) $("#sesionRpe").textContent = s.rpe;
    }

    $("#cerrarSesion").addEventListener("click", () => {
        try { sessionStorage.removeItem("re_sesion"); } catch (e) {}
        const etiqueta = document.querySelector(".account-button span");
        if (etiqueta) etiqueta.textContent = "Acceso personal CFE";
        pintarSesion();
        mostrarMensaje("Sesión cerrada.");
    });

    pintarSesion();

    /* Mostrar / ocultar contraseña */
    $("#verPass").addEventListener("click", () => {
        const visible = pass.type === "text";
        pass.type = visible ? "password" : "text";
        $("#verPass i").className = visible ? "fa-regular fa-eye" : "fa-regular fa-eye-slash";
        $("#verPass").setAttribute("aria-label", visible ? "Mostrar contraseña" : "Ocultar contraseña");
    });

    $("#olvide").addEventListener("click", e => {
        e.preventDefault();
        mostrarMensaje("Solicita el restablecimiento con la mesa de ayuda de TI de CFE.");
    });

    /* ================= VALIDACIÓN ================= */

    function marcar(campo, error, mensaje) {
        $(campo).classList.toggle("invalid", !!mensaje);
        $(error).textContent = mensaje || "";
        return !mensaje;
    }

    function validar() {
        const r = rpe.value.trim();

        const okRpe = marcar(
            "#campoRpe",
            "#errRpe",
            !r ? "Ingresa el código de cuadrilla."
                : !/^[A-Za-z0-9\-_]{1,20}$/.test(r) ? "Formato de código no válido."
                : ""
        );

        const okPass = marcar(
            "#campoPass",
            "#errPass",
            !pass.value ? "Ingresa una contraseña." : ""
        );

        return okRpe && okPass;
    }

    rpe.addEventListener("input", () => marcar("#campoRpe", "#errRpe", ""));
    pass.addEventListener("input", () => marcar("#campoPass", "#errPass", ""));

    /* ================= AUTENTICACIÓN CON POSTGRES ================= */

    async function autenticar(rpeValor) {
        const datos = new URLSearchParams();
        datos.append("rpe", rpeValor);

        try {
            const respuesta = await fetch("/apagones/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: datos
            });

            if (!respuesta.ok) return false;

            const resultado = await respuesta.json();
            return resultado.status === "ok";

        } catch (error) {
            console.error("Error conectando con ../api/login:", error);
            return false;
        }
    }

    function mostrarAlerta(texto, ok = false) {
        alerta.hidden = false;
        alerta.className = "form-alert" + (ok ? " ok" : "");
        alerta.innerHTML =
            `<i class="fa-solid ${ok ? "fa-circle-check" : "fa-circle-exclamation"}"></i><span></span>`;
        alerta.querySelector("span").textContent = texto;
    }

    function cargando(si) {
        boton.disabled = si;
        boton.innerHTML = si
            ? '<span class="spinner"></span><span>Verificando…</span>'
            : "<span>Iniciar sesión</span><i class='fa-solid fa-arrow-right'></i>";
    }

    function bloquear() {
        let restante = BLOQUEO_SEG;
        boton.disabled = true;

        const reloj = setInterval(() => {
            restante--;
            if (restante <= 0) {
                clearInterval(reloj);
                intentos = 0;
                alerta.hidden = true;
                cargando(false);
                return;
            }
            mostrarAlerta(`Demasiados intentos. Intenta de nuevo en ${restante} s.`);
        }, 1000);

        mostrarAlerta(`Demasiados intentos. Intenta de nuevo en ${restante} s.`);
    }

    form.addEventListener("submit", async e => {
        e.preventDefault();
        alerta.hidden = true;

        if (!validar()) {
            form.classList.remove("shake");
            void form.offsetWidth;
            form.classList.add("shake");
            return;
        }

        cargando(true);

        const valido = await autenticar(rpe.value.trim());

        if (!valido) {
            intentos++;
            cargando(false);
            pass.value = "";
            pass.focus();

            form.classList.remove("shake");
            void form.offsetWidth;
            form.classList.add("shake");

            if (intentos >= MAX_INTENTOS) {
                bloquear();
            } else {
                mostrarAlerta(
                    `Código de cuadrilla no registrado. Te quedan ${MAX_INTENTOS - intentos} intentos.`
                );
            }
            return;
        }

        /* Acceso correcto */
        const usuario = rpe.value.trim().toUpperCase();

        if ($("#recordar").checked) RE.store.set("re_rpe", usuario);
        else RE.store.del("re_rpe");

        try {
            sessionStorage.setItem("re_sesion", JSON.stringify({ rpe: usuario, desde: Date.now() }));
        } catch (err) {}

        boton.innerHTML = '<span class="spinner"></span><span>Entrando…</span>';
        mostrarAlerta("Acceso verificado. Redirigiendo…", true);

        setTimeout(() => { window.location.href = "../index.html"; }, 800);
    });

})();