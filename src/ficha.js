// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
import { obtenerPartido } from './api.js';
import { protegerPagina, usuarioActual } from './sesion.js';

const ficha = document.querySelector('#ficha');
const estado = document.querySelector('#estado');
const reintentar = document.querySelector('#reintentar');

function fila(etiqueta, valor) {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.className = 'font-bold';
    dt.textContent = etiqueta;
    dd.textContent = valor || 'Sin información';
    ficha.append(dt, dd);
}

async function cargarDetalle() {
    reintentar.hidden = true;
    estado.textContent = 'Cargando partido…';
    const res = await obtenerPartido(new URLSearchParams(location.search).get('id'));
    if (!res.ok) {
        estado.textContent = res.error;
        reintentar.hidden = res.status === 404;
        return;
    }
    const p = res.data;
    estado.textContent = p.equipoLocal + ' vs ' + p.equipoVisitante;
    fila('Fecha', new Date(p.fecha).toLocaleString('es-CL'));
    for (const [etiqueta, dato] of [['Goles', p.goles], ['Amarillas', p.tarjetasAmarillas], ['Rojas', p.tarjetasRojas]]) {
        fila(etiqueta + ' (local – visitante)', dato.local + ' – ' + dato.visitante);
    }
    for (const lado of ['local', 'visitante']) {
        const cambio = p.cambios?.[lado];
        fila('Cambio ' + lado, cambio?.entra ? 'Entra ' + cambio.entra + ' y sale ' + cambio.sale : 'Sin cambios');
    }
    fila('Incidencias', p.incidencias);
}
if (protegerPagina()) {
    if (location.pathname.endsWith('perfil.html')) {
        const u = usuarioActual();
        fila('Nombre', [u.nombre, u.apellidos].filter(Boolean).join(' '));
        fila('Correo', u.correo);
        if (u.nacionalidad) fila('Nacionalidad', u.nacionalidad);
    } else {
        reintentar.onclick = cargarDetalle;
        cargarDetalle();
    }
}
// [IA] fin
