// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
import { cerrarSesion, obtenerToken } from './api.js';
export function usuarioActual() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
        return usuario?.id && usuario.correo ? usuario : null;
    } catch {
        return null;
    }
}

export function protegerPagina() {
    if (usuarioActual() && obtenerToken()) {
        return true;
    }
    location.replace('login.html');
    return false;
}

export function limpiarSeleccion() {
    for (const clave of ['Equipo Local', 'Equipo Visitante']) {
        localStorage.removeItem(clave);
        sessionStorage.removeItem(clave);
    }
   sessionStorage.removeItem('Id Equipo Local');
    sessionStorage.removeItem('Id Equipo Visitante');
}
if (document.querySelector('#btn-cerrar-sesion')) window.addEventListener('pageshow', protegerPagina);
document.querySelector('#btn-cerrar-sesion')?.addEventListener('click', async (evento) => {
    evento.preventDefault();
    await cerrarSesion();
    localStorage.removeItem('usuarioLogueado');
    limpiarSeleccion();
    location.replace('index.html');
});

// [IA] fin
