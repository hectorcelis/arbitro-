// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
// Mocks de la E2. Todas las operaciones públicas pasan por servicio().
const normalizar = correo => String(correo ?? '').trim().toLowerCase();
const exito = (data, status = 200) => ({ ok: true, status, data, error: null });
const fallo = (status, error) => ({ ok: false, status, data: null, error });

async function servicio(operacion) {
    await new Promise(resolve => setTimeout(resolve, 300 + Math.floor(Math.random() * 501)));
    try {
        if (new URLSearchParams(location.search).get('error') === '1' || localStorage.getItem('forzarError') === '1')
            return fallo(500, 'Error simulado del servidor');
        return await operacion();
    } catch {
        return fallo(500, 'No se pudieron cargar o guardar los datos. Inténtalo de nuevo.');
    }
}

async function mock(recurso) {
    const respuesta = await fetch('/mocks/' + recurso + '.json');
    if (!respuesta.ok) throw new Error('Error al leer ' + recurso);
    return respuesta.json();
}

function locales(clave) {
    const valor = JSON.parse(localStorage.getItem(clave) ?? '[]');
    if (!Array.isArray(valor)) throw new Error('Datos locales inválidos');
    return valor;
}

function perfilPublico(usuario) {
    const { contrasena, ...perfil } = usuario;
    return perfil;
}

export function obtenerEquipos() {
    return servicio(async () => exito(await mock('equipos')));
}

export function iniciarSesion(correo, contrasena) {
    return servicio(async () => {
        const usuarios = [...await mock('usuarios'), ...locales('usuarios')];
        const usuario = usuarios.find(u => normalizar(u.correo) === normalizar(correo) && u.contrasena === contrasena);
        return usuario ? exito(perfilPublico(usuario)) : fallo(401, 'Correo o contraseña incorrectos');
    });
}

export function registrarUsuario(datos) {
    return servicio(async () => {
        const base = await mock('usuarios');
        const propios = locales('usuarios');
        const correo = normalizar(datos.correo);
        if (!correo || !datos.nombre?.trim() || !datos.contrasena || datos.contrasena.length < 6)
            return fallo(400, 'Revisa el nombre, correo y contraseña (mínimo 6 caracteres).');
        if ([...base, ...propios].some(u => normalizar(u.correo) === correo))
            return fallo(409, 'Ese correo ya está registrado.');
        const usuario = { ...datos, correo, nombre: datos.nombre.trim(), id: crypto.randomUUID() };
        localStorage.setItem('usuarios', JSON.stringify([...propios, usuario]));
        return exito(perfilPublico(usuario), 201);
    });
}

const clave = 'historialPartidos';
let cargaInicial;
async function cargarPartidos() {
    if (!localStorage.getItem('historialSembrado')) {
        cargaInicial ??= mock('partidos').then(ejemplos => {
            if (localStorage.getItem('historialSembrado')) return;
            const previos = locales(clave);
            const ids = new Set(previos.map(p => String(p.id)));
            localStorage.setItem(clave, JSON.stringify([...ejemplos.filter(p => !ids.has(String(p.id))), ...previos]));
            localStorage.setItem('historialSembrado', '1');
        }).finally(() => { cargaInicial = undefined; });
        await cargaInicial;
    }
    return locales(clave);
}

export function obtenerPartidos() {
    return servicio(async () => exito(await cargarPartidos()));
}

export function obtenerPartido(id) {
    return servicio(async () => {
        const partido = (await cargarPartidos()).find(p => String(p.id) === String(id));
        return partido ? exito(partido) : fallo(404, 'El partido no existe.');
    });
}

export function guardarPartido(datos) {
    return servicio(async () => {
        await cargarPartidos();
        const partido = { ...datos, id: crypto.randomUUID(), fecha: new Date().toISOString() };
        localStorage.setItem(clave, JSON.stringify([...locales(clave), partido]));
        return exito(partido, 201);
    });
}

function modificarPartido(id, cambios) {
    return servicio(async () => {
        await cargarPartidos();
        const partidos = locales(clave);
        const indice = partidos.findIndex(p => String(p.id) === String(id));
        if (indice < 0) return fallo(404, 'El partido no existe.');
        let resultado = { id };
        if (cambios === null) partidos.splice(indice, 1);
        else {
            resultado = { ...partidos[indice], goles: cambios.goles, incidencias: cambios.incidencias };
            partidos[indice] = resultado;
        }
        localStorage.setItem(clave, JSON.stringify(partidos));
        return exito(resultado);
    });
}
export function actualizarPartido(id, cambios) { return modificarPartido(id, cambios); }
export function eliminarPartido(id) { return modificarPartido(id, null); }
// [IA] fin
