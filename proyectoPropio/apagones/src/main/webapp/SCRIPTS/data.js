/* =====================================================
   RED ELÉCTRICA CDMX
   Datos de demostración + motor de búsqueda
   (Sustituir por la API real cuando exista)
===================================================== */

const RE = {};


/* ================= UTILIDADES ================= */

RE.norm = s =>
    String(s || "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim();

RE.esc = s =>
    String(s).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

RE.hash = s => {
    let h = 7;
    for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return h;
};

RE.km = (lat1, lng1, lat2, lng2) => {
    const t = x => x * Math.PI / 180;
    const h = Math.sin(t(lat2 - lat1) / 2) ** 2 +
        Math.cos(t(lat1)) * Math.cos(t(lat2)) * Math.sin(t(lng2 - lng1) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
};

/* localStorage con protección (modo privado, bloqueado, etc.) */
RE.store = {
    get(clave, def = null) {
        try {
            const v = localStorage.getItem(clave);
            return v === null ? def : JSON.parse(v);
        } catch (e) { return def; }
    },
    set(clave, valor) {
        try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {}
    },
    del(clave) {
        try { localStorage.removeItem(clave); } catch (e) {}
    }
};

RE.NIVELES = {
    bajo:  { texto: "Operación normal", icono: "fa-circle-check",         color: "#17a66b" },
    medio: { texto: "Riesgo medio",     icono: "fa-triangle-exclamation", color: "#f4b52d" },
    alto:  { texto: "Riesgo alto",      icono: "fa-triangle-exclamation", color: "#e5484d" }
};


/* ================= ALCALDÍAS ================= */

RE.alcaldias = [
    { id: "azcapotzalco",        nombre: "Azcapotzalco",        riesgo: "bajo",  reportes: 1, lat: 19.4869, lng: -99.1840, radio: 3300, tiempo: 2.9 },
    { id: "gustavo-a-madero",    nombre: "Gustavo A. Madero",   riesgo: "alto",  reportes: 7, lat: 19.4833, lng: -99.1133, radio: 5200, tiempo: 4.6 },
    { id: "miguel-hidalgo",      nombre: "Miguel Hidalgo",      riesgo: "bajo",  reportes: 1, lat: 19.4290, lng: -99.2000, radio: 3300, tiempo: 2.8 },
    { id: "cuauhtemoc",          nombre: "Cuauhtémoc",          riesgo: "medio", reportes: 5, lat: 19.4430, lng: -99.1480, radio: 3000, tiempo: 3.7 },
    { id: "venustiano-carranza", nombre: "Venustiano Carranza", riesgo: "medio", reportes: 2, lat: 19.4260, lng: -99.1050, radio: 3000, tiempo: 3.5 },
    { id: "benito-juarez",       nombre: "Benito Juárez",       riesgo: "medio", reportes: 3, lat: 19.3727, lng: -99.1590, radio: 3000, tiempo: 3.1 },
    { id: "coyoacan",            nombre: "Coyoacán",            riesgo: "bajo",  reportes: 2, lat: 19.3467, lng: -99.1617, radio: 3400, tiempo: 2.9 },
    { id: "iztacalco",           nombre: "Iztacalco",           riesgo: "medio", reportes: 2, lat: 19.3950, lng: -99.0970, radio: 2500, tiempo: 3.6 },
    { id: "iztapalapa",          nombre: "Iztapalapa",          riesgo: "alto",  reportes: 8, lat: 19.3550, lng: -99.0620, radio: 5200, tiempo: 5.1 },
    { id: "alvaro-obregon",      nombre: "Álvaro Obregón",      riesgo: "medio", reportes: 3, lat: 19.3590, lng: -99.2030, radio: 4200, tiempo: 3.8 },
    { id: "cuajimalpa",          nombre: "Cuajimalpa",          riesgo: "bajo",  reportes: 0, lat: 19.3570, lng: -99.2990, radio: 3500, tiempo: 3.0 },
    { id: "magdalena-contreras", nombre: "Magdalena Contreras", riesgo: "bajo",  reportes: 0, lat: 19.3200, lng: -99.2400, radio: 2800, tiempo: 3.2 },
    { id: "tlalpan",             nombre: "Tlalpan",             riesgo: "bajo",  reportes: 2, lat: 19.2900, lng: -99.1650, radio: 6200, tiempo: 3.3 },
    { id: "xochimilco",          nombre: "Xochimilco",          riesgo: "bajo",  reportes: 1, lat: 19.2570, lng: -99.1030, radio: 4200, tiempo: 3.4 },
    { id: "tlahuac",             nombre: "Tláhuac",             riesgo: "bajo",  reportes: 1, lat: 19.2860, lng: -99.0050, radio: 4000, tiempo: 3.0 },
    { id: "milpa-alta",          nombre: "Milpa Alta",          riesgo: "bajo",  reportes: 0, lat: 19.1920, lng: -99.0230, radio: 5000, tiempo: 2.7 }
];

RE.alcaldias.forEach(a => { a.key = RE.norm(a.nombre); });

RE.alc = id => RE.alcaldias.find(a => a.id === id);


/* ================= COLONIAS ================= */
/* [nombre, alcaldía, código postal, lat, lng] */

RE.colonias = [
    ["Narvarte Poniente",        "benito-juarez",       "03020", 19.3935, -99.1625],
    ["Del Valle Centro",         "benito-juarez",       "03100", 19.3830, -99.1690],
    ["Portales Norte",           "benito-juarez",       "03300", 19.3695, -99.1510],
    ["Narvarte Oriente",         "benito-juarez",       "03023", 19.3920, -99.1480],
    ["Nápoles",                  "benito-juarez",       "03810", 19.3935, -99.1760],

    ["Roma Norte",               "cuauhtemoc",          "06700", 19.4195, -99.1625],
    ["Centro Histórico",         "cuauhtemoc",          "06000", 19.4326, -99.1332],
    ["Doctores",                 "cuauhtemoc",          "06720", 19.4170, -99.1450],
    ["Santa María la Ribera",    "cuauhtemoc",          "06400", 19.4450, -99.1590],
    ["Condesa",                  "cuauhtemoc",          "06140", 19.4110, -99.1720],

    ["Polanco",                  "miguel-hidalgo",      "11560", 19.4330, -99.1960],
    ["Tacubaya",                 "miguel-hidalgo",      "11870", 19.4030, -99.1870],
    ["Anzures",                  "miguel-hidalgo",      "11590", 19.4330, -99.1800],

    ["Del Carmen",               "coyoacan",            "04100", 19.3500, -99.1620],
    ["Copilco el Alto",          "coyoacan",            "04360", 19.3380, -99.1790],
    ["Pedregal de Santo Domingo","coyoacan",            "04369", 19.3290, -99.1650],

    ["Tlalpan Centro",           "tlalpan",             "14000", 19.2920, -99.1670],
    ["Héroes de Padierna",       "tlalpan",             "14200", 19.3000, -99.2100],
    ["Santa Úrsula Xitla",       "tlalpan",             "14420", 19.2850, -99.1500],

    ["Santa Martha Acatitla",    "iztapalapa",          "09530", 19.3590, -99.0170],
    ["Escuadrón 201",            "iztapalapa",          "09060", 19.3640, -99.1000],
    ["Leyes de Reforma",         "iztapalapa",          "09310", 19.3570, -99.0750],
    ["Ermita Zaragoza",          "iztapalapa",          "09180", 19.3680, -99.0600],
    ["Cabeza de Juárez",         "iztapalapa",          "09225", 19.3200, -99.0500],

    ["Lindavista",               "gustavo-a-madero",    "07300", 19.4900, -99.1330],
    ["San Felipe de Jesús",      "gustavo-a-madero",    "07510", 19.4720, -99.0770],
    ["Cuautepec Barrio Bajo",    "gustavo-a-madero",    "07100", 19.5400, -99.1400],
    ["Providencia",              "gustavo-a-madero",    "07550", 19.4780, -99.0900],

    ["Moctezuma 2a Sección",     "venustiano-carranza", "15530", 19.4270, -99.1020],
    ["Jardín Balbuena",          "venustiano-carranza", "15900", 19.4150, -99.1020],

    ["Agrícola Oriental",        "iztacalco",           "08500", 19.3950, -99.0700],
    ["Granjas México",           "iztacalco",           "08400", 19.4000, -99.1100],

    ["Clavería",                 "azcapotzalco",        "02080", 19.4640, -99.1830],
    ["Azcapotzalco Centro",      "azcapotzalco",        "02000", 19.4870, -99.1840],

    ["San Ángel",                "alvaro-obregon",      "01000", 19.3460, -99.1900],
    ["Santa Fe",                 "alvaro-obregon",      "01210", 19.3600, -99.2600],
    ["Las Águilas",              "alvaro-obregon",      "01710", 19.3560, -99.2150],

    ["Cuajimalpa Centro",        "cuajimalpa",          "05000", 19.3560, -99.2990],
    ["San Jerónimo Lídice",      "magdalena-contreras", "10200", 19.3350, -99.2150],
    ["Xochimilco Centro",        "xochimilco",          "16000", 19.2590, -99.1040],
    ["San Francisco Tlaltenco",  "tlahuac",             "13400", 19.2870, -99.0100],
    ["Villa Milpa Alta",         "milpa-alta",          "12000", 19.1920, -99.0230]

].map(([nombre, alcaldia, cp, lat, lng]) => ({
    nombre, alcaldia, cp, lat, lng, key: RE.norm(nombre)
}));


/* ================= SUBESTACIONES ================= */

RE.subestaciones = [
    { nombre: "SE Narvarte",         alcaldia: "benito-juarez",       lat: 19.3960, lng: -99.1570, mva: 60,  carga: 74, estado: "Normal" },
    { nombre: "SE Polanco",          alcaldia: "miguel-hidalgo",      lat: 19.4350, lng: -99.1930, mva: 90,  carga: 68, estado: "Normal" },
    { nombre: "SE Centro",           alcaldia: "cuauhtemoc",          lat: 19.4320, lng: -99.1400, mva: 120, carga: 83, estado: "Carga alta" },
    { nombre: "SE Doctores",         alcaldia: "cuauhtemoc",          lat: 19.4180, lng: -99.1420, mva: 80,  carga: 71, estado: "Normal" },
    { nombre: "SE Azcapotzalco",     alcaldia: "azcapotzalco",        lat: 19.4880, lng: -99.1900, mva: 100, carga: 62, estado: "Normal" },
    { nombre: "SE Lindavista",       alcaldia: "gustavo-a-madero",    lat: 19.4930, lng: -99.1350, mva: 90,  carga: 91, estado: "Carga alta" },
    { nombre: "SE Cuautepec",        alcaldia: "gustavo-a-madero",    lat: 19.5380, lng: -99.1450, mva: 60,  carga: 88, estado: "Carga alta" },
    { nombre: "SE Moctezuma",        alcaldia: "venustiano-carranza", lat: 19.4250, lng: -99.1000, mva: 70,  carga: 66, estado: "Normal" },
    { nombre: "SE Iztacalco",        alcaldia: "iztacalco",           lat: 19.3980, lng: -99.0900, mva: 60,  carga: 59, estado: "En mantenimiento" },
    { nombre: "SE Iztapalapa Norte", alcaldia: "iztapalapa",          lat: 19.3680, lng: -99.0880, mva: 120, carga: 94, estado: "Carga alta" },
    { nombre: "SE Santa Martha",     alcaldia: "iztapalapa",          lat: 19.3560, lng: -99.0200, mva: 90,  carga: 87, estado: "Carga alta" },
    { nombre: "SE Coyoacán",         alcaldia: "coyoacan",            lat: 19.3470, lng: -99.1500, mva: 80,  carga: 58, estado: "Normal" },
    { nombre: "SE San Ángel",        alcaldia: "alvaro-obregon",      lat: 19.3480, lng: -99.1930, mva: 70,  carga: 64, estado: "Normal" },
    { nombre: "SE Santa Fe",         alcaldia: "alvaro-obregon",      lat: 19.3590, lng: -99.2600, mva: 100, carga: 77, estado: "Normal" },
    { nombre: "SE Tlalpan",          alcaldia: "tlalpan",             lat: 19.2950, lng: -99.1700, mva: 60,  carga: 52, estado: "Normal" },
    { nombre: "SE Xochimilco",       alcaldia: "xochimilco",          lat: 19.2620, lng: -99.1060, mva: 50,  carga: 47, estado: "Normal" }
];

RE.subsDe = idAlcaldia => RE.subestaciones.filter(s => s.alcaldia === idAlcaldia);

RE.subCercana = (lat, lng) => {
    let mejor = null;
    RE.subestaciones.forEach(s => {
        const km = RE.km(lat, lng, s.lat, s.lng);
        if (!mejor || km < mejor.km) mejor = { s, km };
    });
    return mejor;
};


/* ================= REPORTES (generados de forma determinista) ================= */

RE.TIPOS = [
    { nombre: "Falla en línea de distribución", sev: 2 },
    { nombre: "Transformador dañado",           sev: 3 },
    { nombre: "Cable caído",                    sev: 3 },
    { nombre: "Sobrecarga en circuito",         sev: 2 },
    { nombre: "Baja tensión",                   sev: 1 },
    { nombre: "Mantenimiento programado",       sev: 1 }
];

RE.ESTATUS = ["Pendiente", "Cuadrilla en camino", "En atención"];

RE.reportes = (() => {

    /* generador pseudoaleatorio con semilla: siempre los mismos datos */
    let semilla = 2026;
    const rnd = () => {
        semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0;
        let t = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };

    const lista = [];
    let n = 0;

    RE.alcaldias.forEach(a => {

        const cols = RE.colonias.filter(c => c.alcaldia === a.id);

        for (let i = 0; i < a.reportes; i++) {

            const c = cols[i % cols.length];
            const esNarvarte = c.nombre === "Narvarte Poniente";

            const tipo = esNarvarte
                ? RE.TIPOS[0]
                : RE.TIPOS[Math.floor(rnd() * RE.TIPOS.length)];

            lista.push({
                folio: "CDMX-" + (48210 + n * 17),
                tipo: tipo.nombre,
                sev: tipo.sev,
                colonia: c.nombre,
                alcaldia: a.id,
                estatus: esNarvarte ? "Cuadrilla en camino" : RE.ESTATUS[Math.floor(rnd() * RE.ESTATUS.length)],
                horas: esNarvarte ? 0.8 : +(0.4 + rnd() * 8).toFixed(1),
                lat: c.lat + (rnd() - .5) * .008,
                lng: c.lng + (rnd() - .5) * .008
            });

            n++;
        }
    });

    return lista;
})();


/* ================= INFORMACIÓN DE ZONA ================= */

RE.posicionRiesgo = score => {
    if (score < 1)   return Math.round(10 + score * 25);
    if (score < 2.5) return Math.round(45 + (score - 1) * 20);
    return Math.min(94, Math.round(80 + (score - 2.5) * 8));
};

RE.infoColonia = c => {

    const a = RE.alc(c.alcaldia);
    const reps = RE.reportes.filter(r => r.colonia === c.nombre);
    const score = reps.length + { bajo: 0, medio: .5, alto: 1.5 }[a.riesgo];

    return {
        tipo: "colonia",
        nombre: c.nombre,
        ubicacion: a.nombre,
        cp: c.cp,
        alcaldia: a,
        lat: c.lat,
        lng: c.lng,
        nivel: score >= 2.5 ? "alto" : score >= 1 ? "medio" : "bajo",
        score,
        pos: RE.posicionRiesgo(score),
        reportes: reps,
        minutos: c.nombre === "Narvarte Poniente" ? 12 : 3 + RE.hash(c.nombre) % 20
    };
};

RE.infoAlcaldia = a => {

    const score = { bajo: .3, medio: 1.6, alto: 3 }[a.riesgo];

    return {
        tipo: "alcaldia",
        nombre: a.nombre,
        ubicacion: "Ciudad de México",
        alcaldia: a,
        lat: a.lat,
        lng: a.lng,
        nivel: a.riesgo,
        score,
        pos: RE.posicionRiesgo(score),
        reportes: RE.reportes.filter(r => r.alcaldia === a.id),
        minutos: 3 + RE.hash(a.nombre) % 20
    };
};

RE.coloniaPorNombre = nombre => RE.colonias.find(c => c.nombre === nombre);


/* ================= BÚSQUEDA ================= */

function puntaje(q, n) {

    if (q.length < 2) return 0;
    if (n === q) return 100;
    if (n.startsWith(q)) return 80;
    if (q.length >= 3 && n.includes(q)) return 60;
    if (n.length >= 4 && q.includes(n)) return 55;

    const palabras = q.split(" ");
    if (palabras.length > 1 && palabras.every(p => n.includes(p))) return 58;

    return 0;
}

function lev(a, b) {

    if (!a.length) return b.length;
    if (!b.length) return a.length;

    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);

    for (let i = 1; i <= a.length; i++) {
        const cur = [i];
        for (let j = 1; j <= b.length; j++) {
            cur[j] = Math.min(
                prev[j] + 1,
                cur[j - 1] + 1,
                prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
            );
        }
        prev = cur;
    }

    return prev[b.length];
}

/* "¿Quisiste decir…?" */
function parecidos(q) {

    const candidatos = [
        ...RE.alcaldias.map(a => ({ label: a.nombre, key: a.key, tipo: "alcaldia" })),
        ...RE.colonias.map(c => ({ label: c.nombre, key: c.key, tipo: "colonia" }))
    ];

    return candidatos
        .map(x => {
            const palabras = x.key.split(" ").concat(x.key);
            const d = Math.min(...palabras.map(p => lev(q, p)));
            return { ...x, r: d / Math.max(q.length, 4) };
        })
        .filter(x => x.r <= 0.4)
        .sort((a, b) => a.r - b.r)
        .slice(0, 3);
}

/*
    Devuelve:
      { tipo: "vacio" }
      { tipo: "nada", motivo?, sugerencias: [{label}] }
      { tipo: "colonia" | "alcaldia" | "cp" | "servicio", zona, alternativas: [colonia], numero? }
*/
RE.buscar = function (texto) {

    const raw = String(texto || "").trim();

    if (!raw) return { tipo: "vacio" };

    const digitos = raw.replace(/[\s-]/g, "");

    /* código postal o número de servicio */
    if (/^\d+$/.test(digitos)) {

        if (digitos.length === 5) {

            const lista = RE.colonias.filter(c => c.cp === digitos);

            return lista.length
                ? { tipo: "cp", zona: RE.infoColonia(lista[0]), alternativas: lista.slice(1) }
                : { tipo: "nada", motivo: "cp", sugerencias: [] };
        }

        if (digitos.length === 12) {

            /* Simulación: sin API real, el servicio se asocia a una colonia de forma estable */
            const c = RE.colonias[RE.hash(digitos) % RE.colonias.length];

            return { tipo: "servicio", numero: digitos, zona: RE.infoColonia(c), alternativas: [] };
        }

        return { tipo: "nada", motivo: "numero", sugerencias: [] };
    }

    /* texto: admite "Colonia, Alcaldía" */
    const partes = raw.split(",").map(RE.norm).filter(Boolean);
    const q = partes[0] || "";
    const extra = partes[1] || "";

    const colonias = RE.colonias
        .map(c => {
            let s = puntaje(q, c.key);
            if (s && extra) {
                const an = RE.alc(c.alcaldia).key;
                if (an.includes(extra) || extra.includes(an)) s += 20;
            }
            return { c, s };
        })
        .filter(x => x.s > 0)
        .sort((a, b) => b.s - a.s);

    const buscarAlcaldia = t =>
        RE.alcaldias
            .map(a => ({ a, s: puntaje(t, a.key) }))
            .filter(x => x.s >= 60)
            .sort((a, b) => b.s - a.s)[0];

    let alcaldia = buscarAlcaldia(q);

    if (!colonias.length && !alcaldia && extra) alcaldia = buscarAlcaldia(extra);

    const mejor = colonias[0];

    if (mejor && (!alcaldia || mejor.s > alcaldia.s)) {

        return {
            tipo: "colonia",
            zona: RE.infoColonia(mejor.c),
            alternativas: colonias
                .slice(1)
                .filter(x => x.s >= 55 && x.s >= mejor.s - 30)
                .slice(0, 4)
                .map(x => x.c)
        };
    }

    if (alcaldia) {
        return { tipo: "alcaldia", zona: RE.infoAlcaldia(alcaldia.a), alternativas: [] };
    }

    return { tipo: "nada", sugerencias: parecidos(q) };
};

/* Sugerencias mientras se escribe */
RE.sugerir = function (texto, max = 6) {

    const q = RE.norm(String(texto).split(",")[0]);

    if (q.length < 2) return [];

    if (/^\d+$/.test(q)) {
        return RE.colonias
            .filter(c => c.cp.startsWith(q))
            .slice(0, max)
            .map(c => ({
                label: c.nombre,
                sub: "CP " + c.cp + " · " + RE.alc(c.alcaldia).nombre,
                icono: "fa-envelope"
            }));
    }

    const items = [
        ...RE.alcaldias.map(a => ({ s: puntaje(q, a.key), label: a.nombre, sub: "Alcaldía", icono: "fa-city" })),
        ...RE.colonias.map(c => ({
            s: puntaje(q, c.key),
            label: c.nombre,
            sub: RE.alc(c.alcaldia).nombre + " · CP " + c.cp,
            icono: "fa-location-dot"
        }))
    ];

    return items
        .filter(x => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, max);
};


/* ================= PREFERENCIAS GUARDADAS ================= */

RE.getZona = () => RE.store.get("re_zona", null);
RE.setZona = nombre => RE.store.set("re_zona", nombre);

RE.recientes = () => RE.store.get("re_recientes", []);

RE.guardarReciente = texto => {

    const t = String(texto).trim();
    if (!t) return;

    const lista = RE.recientes().filter(x => RE.norm(x) !== RE.norm(t));
    lista.unshift(t);

    RE.store.set("re_recientes", lista.slice(0, 6));
};

RE.limpiarRecientes = () => RE.store.del("re_recientes");