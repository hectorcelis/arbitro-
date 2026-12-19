// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
import { guardarPartido } from './api.js';
import { protegerPagina,limpiarSeleccion } from './sesion.js';

const local = sessionStorage.getItem('Equipo Local');
const visitante = sessionStorage.getItem('Equipo Visitante');
if (protegerPagina()) {
    if (local && visitante && local !== visitante) configurarActa();
    else location.replace('partido.html');
}

function configurarActa() {
    const form = document.querySelector('#formulario-partido');
    const modal = document.querySelector('#modal-confirmar');
    const confirmar = document.querySelector('#btn-guardar-final');
    const estado = document.querySelector('#resumen-acta');
    const valor = id => document.getElementById(id).value.trim();
    const par = prefijo => ({ local: Number(valor(prefijo + '-eq1')), visitante: Number(valor(prefijo + '-eq2')) });
    let acta;
    document.querySelector('main h1').textContent = local + ' vs ' + visitante;
    form.addEventListener('submit', evento => {
        evento.preventDefault();
        for (const lado of ['eq1', 'eq2']) {
            const entra = valor('entra-' + lado);
            const sale = valor('sale-' + lado);
            if (Boolean(entra) !== Boolean(sale)) {
                const campo = document.getElementById((entra ? 'sale-' : 'entra-') + lado);
                campo.setCustomValidity('Completa ambos nombres del cambio o deja ambos vacíos.');
                campo.reportValidity();
                campo.setCustomValidity('');
                return;
            }
        }
        acta = {
             idEquipoLocal: Number(sessionStorage.getItem('Id Equipo Local')),
            idEquipoVisitante: Number(sessionStorage.getItem('Id Equipo Visitante')),
            goles: par('goles'), tarjetasAmarillas: par('amarillas'), tarjetasRojas: par('rojas'),
            cambios: { local: { entra: valor('entra-eq1'), sale: valor('sale-eq1') },
                visitante: { entra: valor('entra-eq2'), sale: valor('sale-eq2') } },
            incidencias: valor('incidencias') || 'Sin incidencias'
        };
        estado.textContent = local + ' ' + acta.goles.local + ' – ' + acta.goles.visitante + ' ' + visitante;
        modal.showModal();
    });
    const cancelar = document.querySelector('#btn-cancelar');
    cancelar.onclick = () => modal.close();
    modal.addEventListener('cancel', evento => { if (confirmar.disabled) evento.preventDefault(); });
    confirmar.onclick = async () => {
        if (confirmar.disabled) return;
        confirmar.disabled = cancelar.disabled = true;
        estado.textContent = 'Guardando…';
        const res = await guardarPartido(acta);
        if (!res.ok) {
            estado.textContent = res.error + '. Puedes volver a intentar.';
            confirmar.disabled = cancelar.disabled = false;
            return;
        }
        limpiarSeleccion();
        location.replace('historial.html?guardado=1');
    };
}
// [IA] fin
