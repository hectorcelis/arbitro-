# Cliente HTTP en src/api.js y configuración de Vite

Fecha: 2026-12-18
Integrante: Daniel Ayala (@daniev29)
Herramienta y modelo: claude
Archivos afectados: src/api.js (líneas 1–364), .env.example, .gitignore

## Objetivo
Conectar la capa de servicios del frontend (`src/api.js`) con la API REST en Node.js/Express usando variables de entorno de Vite, JWT en header `Authorization: Bearer`, manejo de errores HTTP (401, 422, 204 y errores de red) y adaptación del formato plano de Sequelize de `partidos` al formato que consumen las vistas.
Prompt 1:

let API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
if (API_URL.endsWith('/')) {
    API_URL = API_URL.slice(0, -1);
}

const CLAVE_TOKEN = 'tokenSesion';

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
    if (texto === '') {
        return '';
    }
    return '?' + texto;
}
function adaptarPartido(p) {
    let nombreLocal = '';
    if (p.equipoLocal && p.equipoLocal.nombre) {
        nombreLocal = p.equipoLocal.nombre;
    }

    let nombreVisitante = '';
    if (p.equipoVisitante && p.equipoVisitante.nombre) {
        nombreVisitante = p.equipoVisitante.nombre;
    }

    let cambios = p.cambios;
    if (!cambios) {
        cambios = {
            local: { entra: '', sale: '' },
            visitante: { entra: '', sale: '' }
        };
    }

    return {
        id: p.id,
        fecha: p.fecha,
        idArbitro: p.idArbitro,
        arbitro: p.arbitro || null,
        idEquipoLocal: p.idEquipoLocal,
        idEquipoVisitante: p.idEquipoVisitante,
        equipoLocal: nombreLocal,
        equipoVisitante: nombreVisitante,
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

async function enviarPeticion(ruta, metodo, body, usarToken, redirigirSi401) {
    const headers = {};
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    const token = obtenerToken();
    if (usarToken && token) {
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
    } catch (error) {
        return {
            ok: false,
            status: 0,
            data: null,
            meta: null,
            error: 'No se pudo conectar con el servidor.',
            errores: null
        };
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
    } catch (error) {
        json = null;
    }

    if (!res.ok) {
        if (res.status === 401 && redirigirSi401) {
            borrarToken();
            if (!location.pathname.endsWith('login.html')) {
                location.replace('login.html?expirada=1');
            }
        }

        let mensajeError = 'Error del servidor.';
        if (json && json.error) {
            mensajeError = json.error;
        }

        let erroresCampos = null;
        if (json && json.errores) {
            erroresCampos = json.errores;
        }

        return {
            ok: false,
            status: res.status,
            data: null,
            meta: null,
            error: mensajeError,
            errores: erroresCampos
        };
    }

    let datos = null;
    if (json && json.data !== undefined) {
        datos = json.data;
    }

    let meta = null;
    if (json && json.meta !== undefined) {
        meta = json.meta;
    }

    return {
        ok: true,
        status: res.status,
        data: datos,
        meta: meta,
        error: null,
        errores: null
    };
}

export async function iniciarSesion(correo, contrasena) {
    const body = {
        correo: String(correo || '').trim().toLowerCase(),
        contrasena: contrasena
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
        return {
            ok: false,
            status: 401,
            data: null,
            meta: null,
            error: 'Debes iniciar sesión.',
            errores: null
        };
    }
    return enviarPeticion('/auth/yo', 'GET', undefined, true, false);
}

export async function cerrarSesion() {
    const res = await enviarPeticion('/auth/logout', 'POST', undefined, true, false);
    borrarToken();
    return res;
}

export function obtenerEquipos(params) {
    const ruta = '/equipos' + armarQuery(params);
    return enviarPeticion(ruta, 'GET', undefined, true, true);
}

export async function obtenerPartidos(params) {
    const ruta = '/partidos' + armarQuery(params);
    const res = await enviarPeticion(ruta, 'GET', undefined, true, true);
    if (!res.ok) {
        return res;
    }

    const lista = [];
    if (Array.isArray(res.data)) {
        for (let i = 0; i < res.data.length; i++) {
            lista.push(adaptarPartido(res.data[i]));
        }
    }

    return {
        ok: true,
        status: res.status,
        data: lista,
        meta: res.meta,
        error: null,
        errores: null
    };
}

export async function obtenerPartido(id) {
    const res = await enviarPeticion('/partidos/' + encodeURIComponent(id), 'GET', undefined, true, true);
    if (!res.ok) {
        return res;
    }
    if (res.data) {
        res.data = adaptarPartido(res.data);
    }
    return res;
}

export async function guardarPartido(datos) {
    let golesLocal = 0;
    let golesVisitante = 0;
    if (datos.goles) {
        golesLocal = Number(datos.goles.local || 0);
        golesVisitante = Number(datos.goles.visitante || 0);
    } else {
        golesLocal = Number(datos.golesLocal || 0);
        golesVisitante = Number(datos.golesVisitante || 0);
    }

    let amarillasLocal = 0;
    let amarillasVisitante = 0;
    if (datos.tarjetasAmarillas) {
        amarillasLocal = Number(datos.tarjetasAmarillas.local || 0);
        amarillasVisitante = Number(datos.tarjetasAmarillas.visitante || 0);
    } else {
        amarillasLocal = Number(datos.amarillasLocal || 0);
        amarillasVisitante = Number(datos.amarillasVisitante || 0);
    }

    let rojasLocal = 0;
    let rojasVisitante = 0;
    if (datos.tarjetasRojas) {
        rojasLocal = Number(datos.tarjetasRojas.local || 0);
        rojasVisitante = Number(datos.tarjetasRojas.visitante || 0);
    } else {
        rojasLocal = Number(datos.rojasLocal || 0);
        rojasVisitante = Number(datos.rojasVisitante || 0);
    }

    let fecha = datos.fecha;
    if (!fecha) {
        fecha = new Date().toISOString();
    }

    const body = {
        fecha: fecha,
        idEquipoLocal: Number(datos.idEquipoLocal),
        idEquipoVisitante: Number(datos.idEquipoVisitante),
        golesLocal: golesLocal,
        golesVisitante: golesVisitante,
        amarillasLocal: amarillasLocal,
        amarillasVisitante: amarillasVisitante,
        rojasLocal: rojasLocal,
        rojasVisitante: rojasVisitante,
        cambios: datos.cambios,
        incidencias: datos.incidencias || ''
    };

    const res = await enviarPeticion('/partidos', 'POST', body, true, true);
    if (!res.ok) {
        return res;
    }
    if (res.data) {
        res.data = adaptarPartido(res.data);
    }
    return res;
}

export async function actualizarPartido(id, cambios) {
    const body = {};

    if (cambios.goles) {
        body.golesLocal = Number(cambios.goles.local);
        body.golesVisitante = Number(cambios.goles.visitante);
    } else {
        if (cambios.golesLocal !== undefined) {
            body.golesLocal = Number(cambios.golesLocal);
        }
        if (cambios.golesVisitante !== undefined) {
            body.golesVisitante = Number(cambios.golesVisitante);
        }
    }

    if (cambios.incidencias !== undefined) {
        body.incidencias = cambios.incidencias;
    }

    const res = await enviarPeticion('/partidos/' + encodeURIComponent(id), 'PATCH', body, true, true);
    if (!res.ok) {
        return res;
    }
    if (res.data) {
        res.data = adaptarPartido(res.data);
    }
    return res;
}

export function eliminarPartido(id) {
    return enviarPeticion('/partidos/' + encodeURIComponent(id), 'DELETE', undefined, true, true);
}
este codigo esta correcto segun la rubrica que nos mando el profesor?

Respuesta:

Este archivo es solo la capa de servicios del frontend, así que sirve para evaluar el criterio D (integración con el frontend) y parte del A2 (formato de respuesta). Lo demás (bcrypt, JWT, ORM, CORS, siembra) se juzga en el backend y no lo puedo revisar desde aquí. Dicho eso, el código está bien encaminado, pero tiene puntos que podrían costarte puntaje.

Lo que está bien
Formato de respuesta uniforme. Todo devuelve { ok, status, data, meta, error, errores }, lo que coincide con la sección 5.2 (data, meta, error, errores).
Manejo del 204, útil para eliminar y para el logout.
Errores 422 por campo. Pasas errores hacia las vistas, que es lo que pide D2.
401 con sesión expirada. Borras el token y rediriges a login.html?expirada=1, y evitas el bucle de redirección en el login (redirigirSi401 = false).
localStorage solo para el token, como exige la sección 8.
Ninguna vista necesita fetch, porque todo pasa por aquí.
Filtros, búsqueda y paginación por el servidor, con armarQuery y meta, lo que cubre A4 desde el frontend.
Sin console.log de depuración.
Lo que revisaría
Cambio de modo por configuración. La sección 8 habla de VITE_API_MODO=http y la rúbrica D1 dice "cambiando solo la configuración". Tu archivo solo tiene modo HTTP. Si borraron los mocks, está bien siempre que ninguna vista los use. Si todavía existen, conviene mantener el interruptor o eliminar los mocks del todo.
actualizarPartido es incompleto. Solo envía goles e incidencias. Si la interfaz permite editar tarjetas, cambios, equipos o fecha, esos cambios no se guardarían, y eso fallaría "todas las vistas leen y guardan en el servidor".
Solo hay un recurso en el frontend. Tienes partidos y un GET de equipos. La rúbrica pide CRUD completo en al menos dos recursos y una ruta anidada en la API. Si el backend los tiene, el frontend debería consumir al menos lo que las vistas necesiten.
autenticarOpcional y tokens vencidos. Mandas el token en rutas públicas y, si responden 401, rediriges al login. Si el backend responde 401 ante un token expirado en una ruta pública, la página pública te botaría al login. Lo ideal es que autenticarOpcional ignore tokens inválidos.
Campos que deben coincidir con el backend. adaptarPartido espera golesLocal, amarillasLocal, equipoLocal.nombre (con include) y idArbitro. El backend debe devolver exactamente eso. El registro envía correo y contrasena, y el login igual. El ejemplo del PDF usa email y password, pero eso es solo un ejemplo, mientras sea consistente con tu backend no hay problema.
Validación del frontend. Number(datos.idEquipoLocal) da NaN si viene vacío, y el JSON lo convierte en null. El servidor debería responder 422, así que verifica que lo haga.
Variable sin uso. catch (error) sin usar error en dos lugares. Es menor, pero la sección 9 pide "sin código muerto" y puedes dejarlo como catch {.
Uso de IA

Si alguna parte de este archivo vino de una IA, necesita comentarios // [IA] inicio · ia/AAAA-MM-DD_usuario_tema.md y // [IA] fin, el registro completo en ia/ y un commit con la etiqueta [IA]. Si no, se evalúa negativamente.

Si me muestras las vistas que llaman estas funciones o el backend (rutas y controladores), puedo revisar el resto de los criterios.

Promp 2:
puedes mandarme el mejorado corrigiendo todo lo que corregirias y agregando todo lo que agregarias por favor

Respuesta: 
Te dejé api.js mejorado. Esto es lo que cambié:

Correcciones

actualizarPartido ahora es completo. Envía solo los campos que reciba: fecha, equipos, goles, amarillas, rojas, cambios e incidencias. Antes solo guardaba goles e incidencias.
El 401 ya no te saca de páginas públicas. Solo cierra la sesión y redirige al login si la petición llevaba token. Si hay un 401 sin token, devuelve el error sin redirigir.
IDs vacíos. Un id vacío o inválido ahora se envía como null, no como NaN, para que el servidor responda 422 con el error por campo.
catch {} sin variable sin usar, para cumplir con "sin código muerto".
Menos repetición. Agregué helpers (extraerPar, aContador, adaptarRespuesta, respuestaError) y el comportamiento es el mismo que antes.

Agregado

CRUD de equipos: obtenerEquipo, guardarEquipo, actualizarEquipo y eliminarEquipo.
Ruta anidada: obtenerPartidosDeEquipo(id) llama a GET /api/equipos/:id/partidos.

Qué debes revisar

Las rutas de equipos y el campo nombre son una suposición. Ajústalos a lo que realmente tenga el backend, o dime cómo es y los adapto.
No agregué el interruptor VITE_API_MODO, porque no veo los mocks en el archivo. Si todavía existen, bórralos o dime cómo están hechos y lo agrego.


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