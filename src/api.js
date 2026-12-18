// [IA] inicio · ia/2026-12-18_daniev29_cliente-http-api.md
let API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
if (API_URL.endsWith('/')) {
    API_URL = API_URL.slice(0, -1);
}

const CLAVE_TOKEN = 'tokenSesion';

/* ---------- Token ---------- */

export function obtenerToken() {
    return localStorage.getItem(CLAVE_TOKEN);
}

export function guardarToken(token) {
    if (token) {
        localStorage.setItem(CLAVE_TOKEN, token);
    }
}

export function borrarToken() {
    localStorage.removeItem(CLAVE_TOKEN);
}

/* ---------- Utilidades ---------- */

function armarQuery(params) {
    if (!params) {
        return '';
    }
    const query = new URLSearchParams();
    for (const clave in params) {
        const valor = params[clave];
        if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
            query.set(clave, String(valor).trim());
        }
    }
    const texto = query.toString();
    return texto === '' ? '' : '?' + texto;
}

// Número entero o null si viene vacío o no es número (el servidor responde 422).
function aNumeroONull(valor) {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
        return null;
    }
    const numero = Number(valor);
    return Number.isNaN(numero) ? null : numero;
}

// Contadores (goles, tarjetas): vacío = 0.
function aContador(valor) {
    if (valor === undefined || valor === null || String(valor).trim() === '') {
        return 0;
    }
    return Number(valor);
}

// Lee un par local/visitante, ya sea como objeto anidado ({ goles: { local, visitante } })
// o como campos planos (golesLocal, golesVisitante). Devuelve null si no viene ninguno.
function extraerPar(datos, objeto, claveLocal, claveVisitante) {
    if (datos[objeto]) {
        return {
            local: datos[objeto].local,
            visitante: datos[objeto].visitante
        };
    }
    if (datos[claveLocal] !== undefined || datos[claveVisitante] !== undefined) {
        return {
            local: datos[claveLocal],
            visitante: datos[claveVisitante]
        };
    }
    return null;
}

function respuestaError(status, mensaje) {
    return {
        ok: false,
        status: status,
        data: null,
        meta: null,
        error: mensaje,
        errores: null
    };
}

// Aplica un adaptador a data (objeto o lista) solo si la respuesta fue exitosa.
function adaptarRespuesta(res, adaptador) {
    if (!res.ok || !res.data) {
        return res;
    }
    if (Array.isArray(res.data)) {
        return { ...res, data: res.data.map(adaptador) };
    }
    return { ...res, data: adaptador(res.data) };
}

/* ---------- Adaptadores ---------- */

function adaptarPartido(p) {
    const cambios = p.cambios || {
        local: { entra: '', sale: '' },
        visitante: { entra: '', sale: '' }
    };

    return {
        id: p.id,
        fecha: p.fecha,
        idArbitro: p.idArbitro,
        arbitro: p.arbitro || null,
        idEquipoLocal: p.idEquipoLocal,
        idEquipoVisitante: p.idEquipoVisitante,
        equipoLocal: p.equipoLocal && p.equipoLocal.nombre ? p.equipoLocal.nombre : '',
        equipoVisitante: p.equipoVisitante && p.equipoVisitante.nombre ? p.equipoVisitante.nombre : '',
        goles: {
            local: p.golesLocal || 0,
            visitante: p.golesVisitante || 0
        },
        tarjetasAmarillas: {
            local: p.amarillasLocal || 0,
            visitante: p.amarillasVisitante || 0
        },
        tarjetasRojas: {
            local: p.rojasLocal || 0,
            visitante: p.rojasVisitante || 0
        },
        cambios: cambios,
        incidencias: p.incidencias || 'Sin incidencias'
    };
}

/* ---------- Petición base ---------- */

// usarToken: envía el header Authorization si hay token guardado.
// redirigirSi401: si el servidor responde 401 y había una sesión, la cierra y lleva al login.
async function enviarPeticion(ruta, metodo, body, usarToken, redirigirSi401) {
    const headers = {};
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    const token = obtenerToken();
    const enviaToken = Boolean(usarToken && token);
    if (enviaToken) {
        headers['Authorization'] = 'Bearer ' + token;
    }

    const opciones = {
        method: metodo,
        headers: headers
    };
    if (body !== undefined) {
        opciones.body = JSON.stringify(body);
    }

    let res;
    try {
        res = await fetch(API_URL + ruta, opciones);
    } catch {
        return respuestaError(0, 'No se pudo conectar con el servidor.');
    }

    if (res.status === 204) {
        return {
            ok: true,
            status: 204,
            data: null,
            meta: null,
            error: null,
            errores: null
        };
    }

    let json = null;
    try {
        json = await res.json();
    } catch {
        json = null;
    }

    if (!res.ok) {
        // Solo se cierra la sesión si la petición llevaba token: un 401 sin token
        // en una ruta pública no debe sacar al usuario de la página.
        if (res.status === 401 && redirigirSi401 && enviaToken) {
            borrarToken();
            if (!location.pathname.endsWith('login.html')) {
                location.replace('login.html?expirada=1');
            }
        }

        const respuesta = respuestaError(res.status, 'Error del servidor.');
        if (json && json.error) {
            respuesta.error = json.error;
        }
        if (json && json.errores) {
            respuesta.errores = json.errores;
        }
        return respuesta;
    }

    return {
        ok: true,
        status: res.status,
        data: json && json.data !== undefined ? json.data : null,
        meta: json && json.meta !== undefined ? json.meta : null,
        error: null,
        errores: null
    };
}

/* ---------- Autenticación ---------- */

export async function iniciarSesion(correo, contrasena) {
    const body = {
        correo: String(correo || '').trim().toLowerCase(),
        contrasena: contrasena || ''
    };
    const res = await enviarPeticion('/auth/login', 'POST', body, false, false);
    if (res.ok && res.data && res.data.token) {
        guardarToken(res.data.token);
    }
    return res;
}

export function registrarUsuario(datos) {
    const body = {
        nombre: String(datos.nombre || '').trim(),
        correo: String(datos.correo || '').trim().toLowerCase(),
        contrasena: datos.contrasena || ''
    };
    return enviarPeticion('/auth/registro', 'POST', body, false, false);
}

export async function obtenerSesion() {
    if (!obtenerToken()) {
        return respuestaError(401, 'Debes iniciar sesión.');
    }
    return enviarPeticion('/auth/yo', 'GET', undefined, true, false);
}

export async function cerrarSesion() {
    const res = await enviarPeticion('/auth/logout', 'POST', undefined, true, false);
    borrarToken();
    return res;
}

/* ---------- Equipos (CRUD + ruta anidada) ---------- */

export function obtenerEquipos(params) {
    return enviarPeticion('/equipos' + armarQuery(params), 'GET', undefined, true, true);
}

export function obtenerEquipo(id) {
    return enviarPeticion('/equipos/' + encodeURIComponent(id), 'GET', undefined, true, true);
}

export function guardarEquipo(datos) {
    const body = {
        nombre: String(datos.nombre || '').trim()
    };
    return enviarPeticion('/equipos', 'POST', body, true, true);
}

export function actualizarEquipo(id, cambios) {
    const body = {};
    if (cambios.nombre !== undefined) {
        body.nombre = String(cambios.nombre).trim();
    }
    return enviarPeticion('/equipos/' + encodeURIComponent(id), 'PATCH', body, true, true);
}

export function eliminarEquipo(id) {
    return enviarPeticion('/equipos/' + encodeURIComponent(id), 'DELETE', undefined, true, true);
}

// Ruta anidada: GET /api/equipos/:id/partidos
export async function obtenerPartidosDeEquipo(idEquipo, params) {
    const ruta = '/equipos/' + encodeURIComponent(idEquipo) + '/partidos' + armarQuery(params);
    const res = await enviarPeticion(ruta, 'GET', undefined, true, true);
    return adaptarRespuesta(res, adaptarPartido);
}

/* ---------- Partidos (CRUD) ---------- */

export async function obtenerPartidos(params) {
    const res = await enviarPeticion('/partidos' + armarQuery(params), 'GET', undefined, true, true);
    return adaptarRespuesta(res, adaptarPartido);
}

export async function obtenerPartido(id) {
    const res = await enviarPeticion('/partidos/' + encodeURIComponent(id), 'GET', undefined, true, true);
    return adaptarRespuesta(res, adaptarPartido);
}

export async function guardarPartido(datos) {
    const goles = extraerPar(datos, 'goles', 'golesLocal', 'golesVisitante') || {};
    const amarillas = extraerPar(datos, 'tarjetasAmarillas', 'amarillasLocal', 'amarillasVisitante') || {};
    const rojas = extraerPar(datos, 'tarjetasRojas', 'rojasLocal', 'rojasVisitante') || {};

    const body = {
        fecha: datos.fecha || new Date().toISOString(),
        idEquipoLocal: aNumeroONull(datos.idEquipoLocal),
        idEquipoVisitante: aNumeroONull(datos.idEquipoVisitante),
        golesLocal: aContador(goles.local),
        golesVisitante: aContador(goles.visitante),
        amarillasLocal: aContador(amarillas.local),
        amarillasVisitante: aContador(amarillas.visitante),
        rojasLocal: aContador(rojas.local),
        rojasVisitante: aContador(rojas.visitante),
        cambios: datos.cambios,
        incidencias: datos.incidencias || ''
    };

    const res = await enviarPeticion('/partidos', 'POST', body, true, true);
    return adaptarRespuesta(res, adaptarPartido);
}

// Envía solo los campos que vienen en "cambios" (PATCH parcial).
export async function actualizarPartido(id, cambios) {
    const body = {};

    if (cambios.fecha !== undefined) {
        body.fecha = cambios.fecha;
    }
    if (cambios.idEquipoLocal !== undefined) {
        body.idEquipoLocal = aNumeroONull(cambios.idEquipoLocal);
    }
    if (cambios.idEquipoVisitante !== undefined) {
        body.idEquipoVisitante = aNumeroONull(cambios.idEquipoVisitante);
    }

    const pares = [
        { objeto: 'goles', local: 'golesLocal', visitante: 'golesVisitante' },
        { objeto: 'tarjetasAmarillas', local: 'amarillasLocal', visitante: 'amarillasVisitante' },
        { objeto: 'tarjetasRojas', local: 'rojasLocal', visitante: 'rojasVisitante' }
    ];
    for (const par of pares) {
        const valores = extraerPar(cambios, par.objeto, par.local, par.visitante);
        if (valores) {
            if (valores.local !== undefined) {
                body[par.local] = aContador(valores.local);
            }
            if (valores.visitante !== undefined) {
                body[par.visitante] = aContador(valores.visitante);
            }
        }
    }

    if (cambios.cambios !== undefined) {
        body.cambios = cambios.cambios;
    }
    if (cambios.incidencias !== undefined) {
        body.incidencias = cambios.incidencias;
    }

    const res = await enviarPeticion('/partidos/' + encodeURIComponent(id), 'PATCH', body, true, true);
    return adaptarRespuesta(res, adaptarPartido);
}

export function eliminarPartido(id) {
    return enviarPeticion('/partidos/' + encodeURIComponent(id), 'DELETE', undefined, true, true);
}
// [IA] fin
