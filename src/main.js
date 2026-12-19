// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
import { iniciarSesion, registrarUsuario, obtenerEquipos, obtenerPartidos } from './api.js';
import { protegerPagina, limpiarSeleccion } from './sesion.js';

const privado = Boolean(document.querySelector('#btn-cerrar-sesion'));
if (!privado || protegerPagina()) iniciarVista();

function iniciarVista() {
    const login = document.querySelector('#form-login');
    const registro = document.querySelector('#form-registro');
    const seleccion = document.querySelector('#form-equipos');
    if (login || registro) configurarCuenta(login || registro, Boolean(registro));
    if (seleccion) configurarEquipos(seleccion);
    if (document.querySelector('#resumen-panel')) cargarPanel();
}

function mensaje(form, texto) {
    let zona = form.querySelector('[role="status"]');
    if (!zona) {
        zona = document.createElement('p');
        zona.setAttribute('role', 'status');
        form.append(zona);
    }
    zona.textContent = texto;
}

function configurarCuenta(form, esRegistro) {
    form.addEventListener('submit', async evento => {
        evento.preventDefault();
        const boton = form.querySelector('[type="submit"]');
        if (boton.disabled) return;
        const datos = Object.fromEntries(new FormData(form));
        for (const campo of form.querySelectorAll('input[type=text][required]')) {
            if (!campo.value.trim()) {
                campo.setCustomValidity('Completa este campo.');
                campo.reportValidity();
                campo.setCustomValidity('');
                return;
            }
        }
        boton.disabled = true;
        mensaje(form, 'Procesando…');
        const res = esRegistro ? await registrarUsuario(datos) : await iniciarSesion(datos.correo, datos.contrasena);
        if (!res.ok) {
            mensaje(form, res.error);
            boton.disabled = false;
            return;
        }
        if (!esRegistro) {
            limpiarSeleccion();
            localStorage.setItem('usuarioLogueado', JSON.stringify(res.data.usuario));
        }
        mensaje(form, esRegistro ? 'Cuenta creada. Ya puedes iniciar sesión.' : 'Sesión iniciada.');
        setTimeout(() => location.assign(esRegistro ? 'login.html' : 'dashboard.html'), 750);
    });
}

async function configurarEquipos(form) {
    const boton = form.querySelector('[type="submit"]');
    const campos = [...form.querySelectorAll('input[list]')];
    let equipos = [];
    form.addEventListener('submit', evento => {
        evento.preventDefault();
        if (boton.disabled) return;
        const elegidos = campos.map(campo => equipos.find(e => e.nombre.toLocaleLowerCase() === campo.value.trim().toLocaleLowerCase()));
        const invalido = elegidos.findIndex(equipo => !equipo);
        if (invalido !== -1 || elegidos[0].nombre === elegidos[1].nombre) {
            const campo = campos[invalido === -1 ? 1 : invalido];
            campo.setCustomValidity(invalido === -1 ? 'Elige dos equipos distintos.' : 'Elige un equipo de la lista.');
            campo.reportValidity();
            campo.setCustomValidity('');
            return;
        }
        sessionStorage.setItem('Equipo Local', elegidos[0].nombre);
        sessionStorage.setItem('Equipo Visitante', elegidos[1].nombre);
        sessionStorage.setItem('Id Equipo Local', elegidos[0].id);
        sessionStorage.setItem('Id Equipo Visitante', elegidos[1].id);
        location.assign('partidos.html');
    });
    async function cargar() {
        boton.disabled = true;
        mensaje(form, 'Cargando equipos…');
         const res = await obtenerEquipos({ limite: 100 });
        if (!res.ok) {
            mensaje(form, res.error);
            const reintento = document.createElement('button');
            reintento.type = 'button';
            reintento.textContent = 'Reintentar';
            reintento.onclick = () => { reintento.remove(); cargar(); };
            form.append(reintento);
            return;
        }
        equipos = res.data;
        document.querySelector('#opciones').replaceChildren(...equipos.map(e => new Option(e.nombre, e.nombre)));
        mensaje(form, equipos.length ? '' : 'Todavía no hay equipos.');
        boton.disabled = equipos.length < 2;
    }
    await cargar();
}

async function cargarPanel() {
    const zona = document.querySelector('#resumen-panel');
    zona.textContent = 'Cargando resumen…';
   const res = await obtenerPartidos({ limite: 1 });
    zona.textContent = res.ok ? 'Actas registradas: ' + res.meta.total : res.error;
    const boton = document.querySelector('#reintentar-panel');
    boton.hidden = res.ok;
    boton.onclick = cargarPanel;
}
// [IA] fin
