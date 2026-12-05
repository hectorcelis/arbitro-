# Revisión posterior de Acta Digital según la pauta E2

- Fecha de la consulta en Chile: 2026-11-30
- Cuenta que hizo la consulta: @hectorcelis
- Herramienta: ChatGPT, Codex
- Base: main, 382ed51
- Objetivo: revisar y corregir una copia local. La conversación y el archivo adjunto constituyen la respuesta de revisión. No se hizo un commit.

## Prompt
ahora en mi canvas conéctate y busca en anuncios o modulos el que diga algo como rubrica e2 busca eso y corrige todo lo que este mal en este codigo y me lo vas a explicando paso a paso

## Respuestas de avance
Buscaré la rúbrica E2 en Canvas y revisaré qué repositorio corresponde a esa entrega. Te dejaré las correcciones y la explicación paso a paso acá en el chat.

Encontré el PDF oficial y el proyecto `arbitro-`. Ya identifiqué dos fallas en el flujo principal: el registro guarda el usuario y luego llama a una función que no existe, y el acta escucha el clic del botón en vez del envío del formulario. Estoy corrigiendo una copia local para que puedas probarla sin publicar cambios en GitHub.

La copia ya pasó una prueba en navegador del recorrido completo: crear una cuenta, iniciar sesión, guardar un partido 0–0 sin cambios, editarlo y eliminarlo. También comprobé que la edición persiste al recargar y que el historial distingue entre una búsqueda sin resultados y un error del servicio.

## Cambios de código entregados
Las líneas con + son la respuesta incorporada a la copia. Las líneas con - pertenecen a la versión original. Los bloques ya existentes conservan su procedencia. El índice anterior solo listaba tres consultas. Se conservan los registros históricos tal como fueron encontrados, incluidas las discrepancias de fechas, sin reconstruir conversaciones de otros integrantes.


### src/alpine.js

```diff
+// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
+import Alpine from 'alpinejs';
+Alpine.start();
+// [IA] fin
```

### src/ficha.js

```diff
+// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
+import { obtenerPartido } from './api.js';
+import { protegerPagina, usuarioActual } from './sesion.js';
+
+const ficha = document.querySelector('#ficha');
+const estado = document.querySelector('#estado');
+const reintentar = document.querySelector('#reintentar');
+
+function fila(etiqueta, valor) {
+    const dt = document.createElement('dt');
+    const dd = document.createElement('dd');
+    dt.className = 'font-bold';
+    dt.textContent = etiqueta;
+    dd.textContent = valor || 'Sin información';
+    ficha.append(dt, dd);
+}
+
+async function cargarDetalle() {
+    reintentar.hidden = true;
+    estado.textContent = 'Cargando partido…';
+    const res = await obtenerPartido(new URLSearchParams(location.search).get('id'));
+    if (!res.ok) {
+        estado.textContent = res.error;
+        reintentar.hidden = res.status === 404;
+        return;
+    }
+    const p = res.data;
+    estado.textContent = p.equipoLocal + ' vs ' + p.equipoVisitante;
+    fila('Fecha', new Date(p.fecha).toLocaleString('es-CL'));
+    for (const [etiqueta, dato] of [['Goles', p.goles], ['Amarillas', p.tarjetasAmarillas], ['Rojas', p.tarjetasRojas]]) {
+        fila(etiqueta + ' (local – visitante)', dato.local + ' – ' + dato.visitante);
+    }
+    for (const lado of ['local', 'visitante']) {
+        const cambio = p.cambios?.[lado];
+        fila('Cambio ' + lado, cambio?.entra ? 'Entra ' + cambio.entra + ' y sale ' + cambio.sale : 'Sin cambios');
+    }
+    fila('Incidencias', p.incidencias);
+}
+if (protegerPagina()) {
+    if (location.pathname.endsWith('perfil.html')) {
+        const u = usuarioActual();
+        fila('Nombre', [u.nombre, u.apellidos].filter(Boolean).join(' '));
+        fila('Correo', u.correo);
+        if (u.nacionalidad) fila('Nacionalidad', u.nacionalidad);
+    } else {
+        reintentar.onclick = cargarDetalle;
+        cargarDetalle();
+    }
+}
+// [IA] fin
```

### src/sesion.js

```diff
+// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
+export function usuarioActual() {
+    try {
+        const usuario = JSON.parse(localStorage.getItem('usuarioLogueado'));
+        return usuario?.id && usuario.correo ? usuario : null;
+    } catch {
+        return null;
+    }
+}
+
+export function protegerPagina() {
+    if (usuarioActual()) return true;
+    location.replace('login.html');
+    return false;
+}
+
+export function limpiarSeleccion() {
+    for (const clave of ['Equipo Local', 'Equipo Visitante']) {
+        localStorage.removeItem(clave);
+        sessionStorage.removeItem(clave);
+    }
+}
+
+if (document.querySelector('#btn-cerrar-sesion')) window.addEventListener('pageshow', protegerPagina);
+document.querySelector('#btn-cerrar-sesion')?.addEventListener('click', evento => {
+    evento.preventDefault();
+    localStorage.removeItem('usuarioLogueado');
+    limpiarSeleccion();
+    location.replace('index.html');
+});
+// [IA] fin
```

### src/partidos.js

```diff
diff --git a/src/partidos.js b/src/partidos.js
index 6afab00..d384fe5 100644
--- a/src/partidos.js
+++ b/src/partidos.js
@@ -1,92 +1,61 @@
+// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
 import { guardarPartido } from './api.js';
-
-document.addEventListener('DOMContentLoaded', () => {
-    const usuarioActivo = localStorage.getItem('usuarioLogueado');
-
-    if (!usuarioActivo) {
-        alert('Acceso denegado: Debes registrarte e iniciar sesión para iniciar un partido.');
-        window.location.href = 'login.html';
-        return;
-    }
-
-    const btnTerminar = document.querySelector('#btn-terminar');
-
-    if (btnTerminar) {
-        btnTerminar.addEventListener('click', async (e) => {
-            e.preventDefault();
-
-            const goles1 = document.querySelector('#goles-eq1');
-            const goles2 = document.querySelector('#goles-eq2');
-            const amarillas1 = document.querySelector('#amarillas-eq1');
-            const amarillas2 = document.querySelector('#amarillas-eq2');
-            const rojas1 = document.querySelector('#rojas-eq1');
-            const rojas2 = document.querySelector('#rojas-eq2');
-            const entra1 = document.querySelector('#entra-eq1');
-            const sale1 = document.querySelector('#sale-eq1');
-            const entra2 = document.querySelector('#entra-eq2');
-            const sale2 = document.querySelector('#sale-eq2');
-            const incidencias = document.querySelector('#incidencias');
-
-            const campos = [
-                goles1, goles2,
-                amarillas1, amarillas2,
-                rojas1, rojas2,
-                entra1, sale1,
-                entra2, sale2,
-                incidencias
-            ];
-
-            const campoVacio = campos.find(campo => !campo || campo.value.trim() === '');
-
-            if (campoVacio) {
-                alert('⚠️ ¡Atención! Es obligatorio rellenar TODOS los campos del acta antes de guardar.');
-                campoVacio.focus();
+import { protegerPagina, usuarioActual, limpiarSeleccion } from './sesion.js';
+
+const local = sessionStorage.getItem('Equipo Local');
+const visitante = sessionStorage.getItem('Equipo Visitante');
+if (protegerPagina()) {
+    if (local && visitante && local !== visitante) configurarActa();
+    else location.replace('partido.html');
+}
+
+function configurarActa() {
+    const form = document.querySelector('#formulario-partido');
+    const modal = document.querySelector('#modal-confirmar');
+    const confirmar = document.querySelector('#btn-guardar-final');
+    const estado = document.querySelector('#resumen-acta');
+    const valor = id => document.getElementById(id).value.trim();
+    const par = prefijo => ({ local: Number(valor(prefijo + '-eq1')), visitante: Number(valor(prefijo + '-eq2')) });
+    let acta;
+    document.querySelector('main h1').textContent = local + ' vs ' + visitante;
+    form.addEventListener('submit', evento => {
+        evento.preventDefault();
+        for (const lado of ['eq1', 'eq2']) {
+            const entra = valor('entra-' + lado);
+            const sale = valor('sale-' + lado);
+            if (Boolean(entra) !== Boolean(sale)) {
+                const campo = document.getElementById((entra ? 'sale-' : 'entra-') + lado);
+                campo.setCustomValidity('Completa ambos nombres del cambio o deja ambos vacíos.');
+                campo.reportValidity();
+                campo.setCustomValidity('');
                 return;
             }
-
-            const mensaje = `¿Guardar acta?\n\nEquipo 1: ${goles1.value.trim()}\nEquipo 2: ${goles2.value.trim()}\nIncidencias: ${incidencias.value.trim()}`;
-
-            if (confirm(mensaje)) {
-                const equipoLocal = localStorage.getItem('Equipo Local') || 'Equipo Local';
-                const equipoVisitante = localStorage.getItem('Equipo Visitante') || 'Equipo Visitante';
-
-                const datosPartido = {
-                    equipoLocal,
-                    equipoVisitante,
-                    goles: {
-                        local: Number(goles1.value.trim()),
-                        visitante: Number(goles2.value.trim())
-                    },
-                    tarjetasAmarillas: {
-                        local: Number(amarillas1.value.trim()),
-                        visitante: Number(amarillas2.value.trim())
-                    },
-                    tarjetasRojas: {
-                        local: Number(rojas1.value.trim()),
-                        visitante: Number(rojas2.value.trim())
-                    },
-                    cambios: {
-                        local: {
-                            entra: entra1.value.trim(),
-                            sale: sale1.value.trim()
-                        },
-                        visitante: {
-                            entra: entra2.value.trim(),
-                            sale: sale2.value.trim()
-                        }
-                    },
-                    incidencias: incidencias.value.trim()
-                };
-
-                const respuesta = await guardarPartido(datosPartido);
-
-                if (respuesta.ok) {
-                    alert('¡Acta de partido guardada con éxito!');
-                    window.location.href = 'dashboard.html';
-                } else {
-                    alert(respuesta.error);
-                }
-            }
-        });
-    }
-});
\ No newline at end of file
+        }
+        acta = {
+            equipoLocal: local, equipoVisitante: visitante, idArbitro: usuarioActual().id,
+            goles: par('goles'), tarjetasAmarillas: par('amarillas'), tarjetasRojas: par('rojas'),
+            cambios: { local: { entra: valor('entra-eq1'), sale: valor('sale-eq1') },
+                visitante: { entra: valor('entra-eq2'), sale: valor('sale-eq2') } },
+            incidencias: valor('incidencias') || 'Sin incidencias'
+        };
+        estado.textContent = local + ' ' + acta.goles.local + ' – ' + acta.goles.visitante + ' ' + visitante;
+        modal.showModal();
+    });
+    const cancelar = document.querySelector('#btn-cancelar');
+    cancelar.onclick = () => modal.close();
+    modal.addEventListener('cancel', evento => { if (confirmar.disabled) evento.preventDefault(); });
+    confirmar.onclick = async () => {
+        if (confirmar.disabled) return;
+        confirmar.disabled = cancelar.disabled = true;
+        estado.textContent = 'Guardando…';
+        const res = await guardarPartido(acta);
+        if (!res.ok) {
+            estado.textContent = res.error + '. Puedes volver a intentar.';
+            confirmar.disabled = cancelar.disabled = false;
+            return;
+        }
+        limpiarSeleccion();
+        location.replace('historial.html?guardado=1');
+    };
+}
+// [IA] fin
```

### src/main.js

```diff
diff --git a/src/main.js b/src/main.js
index d92b50a..8db3cf9 100644
--- a/src/main.js
+++ b/src/main.js
@@ -1,251 +1,108 @@
-import { iniciarSesion, registrarUsuario, obtenerEquipos, guardarPartido } from './api.js';
-
-// [IA] inicio ia/2026-10-28_hectorcelis_integracion-y-rutas.md
-const urlActual = window.location.href.toLowerCase();
-const esPaginaPublica = 
-    urlActual.includes('login.html') || 
-    urlActual.includes('registro.html') || 
-    urlActual.includes('index.html') || 
-    window.location.pathname === '/' || 
-    window.location.pathname === '';
-
-function protegerRuta() {
-    const usuarioActivo = localStorage.getItem('usuarioLogueado');
-    if (!usuarioActivo && !esPaginaPublica) {
-        alert('Acceso denegado: Debes iniciar sesión para acceder.');
-        window.location.replace('login.html'); 
-    }
+// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
+import { iniciarSesion, registrarUsuario, obtenerEquipos, obtenerPartidos } from './api.js';
+import { protegerPagina, limpiarSeleccion } from './sesion.js';
+
+const privado = Boolean(document.querySelector('#btn-cerrar-sesion'));
+if (!privado || protegerPagina()) iniciarVista();
+
+function iniciarVista() {
+    const login = document.querySelector('#form-login');
+    const registro = document.querySelector('#form-registro');
+    const seleccion = document.querySelector('#form-equipos');
+    if (login || registro) configurarCuenta(login || registro, Boolean(registro));
+    if (seleccion) configurarEquipos(seleccion);
+    if (document.querySelector('#resumen-panel')) cargarPanel();
 }
 
-protegerRuta();
-
-window.addEventListener('pageshow', (event) => {
-    if (event.persisted) {
-        protegerRuta();
-    }
-});
-// [IA] fin
-
-document.addEventListener('DOMContentLoaded', async () => {
-    const formLogin = document.querySelector('#form-login');
-    const formRegistro = document.querySelector('#form-registro');
-    const formEquipos = document.querySelector('#form-equipos');
-    
-    // [IA] inicio ia/2026-10-28_hectorcelis_integracion-y-rutas.md
-    const formPartido = document.querySelector('#formulario-partido') || document.querySelector('#form-partido');
-    
-    // Funcionalidad para cerrar sesión
-    const btnCerrarSesion = document.querySelector('#btn-cerrar-sesion');
-    if (btnCerrarSesion) {
-        btnCerrarSesion.addEventListener('click', (e) => {
-            e.preventDefault();
-            // Borramos al usuario de la memoria
-            localStorage.removeItem('usuarioLogueado');
-            // Redirigimos bloqueando el botón "Atrás"
-            window.location.replace('index.html');
-        });
-    }
-    // [IA] fin
-
-    await cargarEquipos();
-
-    if (formLogin) {
-        formLogin.addEventListener('submit', async (e) => {
-            e.preventDefault();
-
-            const correo = document.querySelector('#correo').value.trim();
-            const contrasena = document.querySelector('#contrasena').value;
-
-            const respuesta = await iniciarSesion(correo, contrasena);
-
-            if (respuesta.ok) {
-                localStorage.setItem('usuarioLogueado', JSON.stringify(respuesta.data));
-                window.location.href = 'dashboard.html';
-            } else {
-                alert(respuesta.error);
-            }
-        });
-    }
-
-    // [IA] inicio · ia/2026-11-11_daniev29_validacion-registro.md
-    if (formRegistro) {
-        formRegistro.addEventListener('submit', async (e) => {
-            e.preventDefault();
-            const btnSubmit = formRegistro.querySelector('button[type="submit"]');
-            const errorPass = document.querySelector('#error-contrasena');
-            const inputPass = document.querySelector('#contrasena');
-            
-            const correo = document.querySelector('#correo').value.trim();
-            const contrasena = inputPass.value;
-
-            if (contrasena.length < 6) {
-                errorPass.textContent = 'La contraseña debe tener al menos 6 caracteres.';
-                errorPass.classList.remove('hidden');
-                inputPass.classList.add('border-red-500');
-                return; 
-            } else {
-                errorPass.classList.add('hidden');
-                inputPass.classList.remove('border-red-500');
-            }
-
-            
-            btnSubmit.disabled = true;
-            btnSubmit.textContent = 'Registrando...';
-
-            const nuevoUsuario = { correo, contrasena };
-            const respuesta = await registrarUsuario(nuevoUsuario);
-
-           
-            btnSubmit.disabled = false;
-            btnSubmit.textContent = 'Registrarse';
-
-            if (respuesta.ok) {
-                mostrarToast('¡Registro exitoso! Redirigiendo...', 'ok');
-                setTimeout(() => window.location.href = 'login.html', 1500);
-            } else {
-                mostrarToast(respuesta.error, 'error');
-            }
-        });
-    }
-    // [IA] fin
-
-    if (formEquipos) {
-        formEquipos.addEventListener('submit', (e) => {
-            e.preventDefault();
-
-            const select1 = document.querySelector('#seleccionar1');
-            const select2 = document.querySelector('#seleccionar2');
-
-            const equipo1 = select1.value.trim();
-            const equipo2 = select2.value.trim();
-
-            if (equipo1 === equipo2 && equipo1 !== '') {
-                alert('Error: Un equipo no puede jugar contra sí mismo.');
-                select1.value = '';
-                select2.value = '';
-                select1.focus();
-                return;
-            }
-
-            if (!equipo1 || !equipo2) {
-                alert('Por favor, selecciona ambos equipos.');
-                return;
-            }
-
-            localStorage.setItem('Equipo Local', equipo1);
-            localStorage.setItem('Equipo Visitante', equipo2);
-
-            window.location.href = 'partidos.html';
-        });
+function mensaje(form, texto) {
+    let zona = form.querySelector('[role="status"]');
+    if (!zona) {
+        zona = document.createElement('p');
+        zona.setAttribute('role', 'status');
+        form.append(zona);
     }
+    zona.textContent = texto;
+}
 
-    if (formPartido) {
-        // [IA] inicio ia/2026-10-28_hectorcelis_validacion-nombres.md
-        const camposNombres = ['#entra-eq1', '#sale-eq1', '#entra-eq2', '#sale-eq2'];
-        camposNombres.forEach(selector => {
-            const input = document.querySelector(selector);
-            if (input) {
-                input.addEventListener('input', function() {
-                    // Expresión regular: permite solo letras (mayúsculas, minúsculas), acentos, la ñ y espacios.
-                    this.value = this.value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '');
-                });
-            }
-        });
-        // [IA] fin
-
-        formPartido.addEventListener('submit', async (e) => {
-            e.preventDefault();
-
-            const goles1 = document.querySelector('#goles-eq1');
-            const goles2 = document.querySelector('#goles-eq2');
-            const amarillas1 = document.querySelector('#amarillas-eq1');
-            const amarillas2 = document.querySelector('#amarillas-eq2');
-            const rojas1 = document.querySelector('#rojas-eq1');
-            const rojas2 = document.querySelector('#rojas-eq2');
-            const entra1 = document.querySelector('#entra-eq1');
-            const sale1 = document.querySelector('#sale-eq1');
-            const entra2 = document.querySelector('#entra-eq2');
-            const sale2 = document.querySelector('#sale-eq2');
-            const incidencias = document.querySelector('#incidencias');
-
-            const campos = [
-                goles1, goles2,
-                amarillas1, amarillas2,
-                rojas1, rojas2,
-                entra1, sale1,
-                entra2, sale2,
-                incidencias
-            ];
-
-            const campoVacio = campos.find(campo => !campo || campo.value.trim() === '');
-
-            if (campoVacio) {
-                alert('⚠️ ¡Atención! Es obligatorio rellenar TODOS los campos del acta antes de guardar.');
-                campoVacio.focus();
+function configurarCuenta(form, esRegistro) {
+    form.addEventListener('submit', async evento => {
+        evento.preventDefault();
+        const boton = form.querySelector('[type="submit"]');
+        if (boton.disabled) return;
+        const datos = Object.fromEntries(new FormData(form));
+        for (const campo of form.querySelectorAll('input[type=text][required]')) {
+            if (!campo.value.trim()) {
+                campo.setCustomValidity('Completa este campo.');
+                campo.reportValidity();
+                campo.setCustomValidity('');
                 return;
             }
+        }
+        boton.disabled = true;
+        mensaje(form, 'Procesando…');
+        const res = esRegistro ? await registrarUsuario(datos) : await iniciarSesion(datos.correo, datos.contrasena);
+        if (!res.ok) {
+            mensaje(form, res.error);
+            boton.disabled = false;
+            return;
+        }
+        if (!esRegistro) {
+            limpiarSeleccion();
+            localStorage.setItem('usuarioLogueado', JSON.stringify(res.data));
+        }
+        mensaje(form, esRegistro ? 'Cuenta creada. Ya puedes iniciar sesión.' : 'Sesión iniciada.');
+        setTimeout(() => location.assign(esRegistro ? 'login.html' : 'dashboard.html'), 750);
+    });
+}
 
-            const mensaje = `¿Guardar acta?\n\nEquipo 1: ${goles1.value.trim()}\nEquipo 2: ${goles2.value.trim()}\nIncidencias: ${incidencias.value.trim()}`;
-
-            if (confirm(mensaje)) {
-                const equipoLocal = localStorage.getItem('Equipo Local') || 'Equipo Local';
-                const equipoVisitante = localStorage.getItem('Equipo Visitante') || 'Equipo Visitante';
-
-                const datosPartido = {
-                    equipoLocal,
-                    equipoVisitante,
-                    goles: {
-                        local: Number(goles1.value.trim()),
-                        visitante: Number(goles2.value.trim())
-                    },
-                    tarjetasAmarillas: {
-                        local: Number(amarillas1.value.trim()),
-                        visitante: Number(amarillas2.value.trim())
-                    },
-                    tarjetasRojas: {
-                        local: Number(rojas1.value.trim()),
-                        visitante: Number(rojas2.value.trim())
-                    },
-                    cambios: {
-                        local: {
-                            entra: entra1.value.trim(),
-                            sale: sale1.value.trim()
-                        },
-                        visitante: {
-                            entra: entra2.value.trim(),
-                            sale: sale2.value.trim()
-                        }
-                    },
-                    incidencias: incidencias.value.trim()
-                };
-
-                const respuesta = await guardarPartido(datosPartido);
-
-                if (respuesta.ok) {
-                    alert('¡Acta de partido guardada con éxito!');
-                    window.location.href = 'dashboard.html';
-                } else {
-                    alert(respuesta.error);
-                }
-            }
-        });
+async function configurarEquipos(form) {
+    const boton = form.querySelector('[type="submit"]');
+    const campos = [...form.querySelectorAll('input[list]')];
+    let equipos = [];
+    form.addEventListener('submit', evento => {
+        evento.preventDefault();
+        if (boton.disabled) return;
+        const elegidos = campos.map(campo => equipos.find(e => e.nombre.toLocaleLowerCase() === campo.value.trim().toLocaleLowerCase()));
+        const invalido = elegidos.findIndex(equipo => !equipo);
+        if (invalido !== -1 || elegidos[0].nombre === elegidos[1].nombre) {
+            const campo = campos[invalido === -1 ? 1 : invalido];
+            campo.setCustomValidity(invalido === -1 ? 'Elige dos equipos distintos.' : 'Elige un equipo de la lista.');
+            campo.reportValidity();
+            campo.setCustomValidity('');
+            return;
+        }
+        sessionStorage.setItem('Equipo Local', elegidos[0].nombre);
+        sessionStorage.setItem('Equipo Visitante', elegidos[1].nombre);
+        location.assign('partidos.html');
+    });
+    async function cargar() {
+        boton.disabled = true;
+        mensaje(form, 'Cargando equipos…');
+        const res = await obtenerEquipos();
+        if (!res.ok) {
+            mensaje(form, res.error);
+            const reintento = document.createElement('button');
+            reintento.type = 'button';
+            reintento.textContent = 'Reintentar';
+            reintento.onclick = () => { reintento.remove(); cargar(); };
+            form.append(reintento);
+            return;
+        }
+        equipos = res.data;
+        document.querySelector('#opciones').replaceChildren(...equipos.map(e => new Option(e.nombre, e.nombre)));
+        mensaje(form, equipos.length ? '' : 'Todavía no hay equipos.');
+        boton.disabled = equipos.length < 2;
     }
-});
-
-async function cargarEquipos() {
-    // [IA] inicio ia/2026-10-28_hectorcelis_integracion-y-rutas.md
-    const datalist = document.querySelector('#opciones') || document.querySelector('#equipos-lista');
-    // [IA] fin
-    if (!datalist) return;
-
-    const respuesta = await obtenerEquipos();
+    await cargar();
+}
 
-    if (respuesta.ok) {
-        datalist.innerHTML = '';
-        respuesta.data.forEach((equipo) => {
-            const option = document.createElement('option');
-            option.value = equipo.nombre;
-            datalist.appendChild(option);
-        });
-    }
-}
\ No newline at end of file
+async function cargarPanel() {
+    const zona = document.querySelector('#resumen-panel');
+    zona.textContent = 'Cargando resumen…';
+    const res = await obtenerPartidos();
+    zona.textContent = res.ok ? 'Actas registradas: ' + res.data.length : res.error;
+    const boton = document.querySelector('#reintentar-panel');
+    boton.hidden = res.ok;
+    boton.onclick = cargarPanel;
+}
+// [IA] fin
```

### src/historial.js

```diff
diff --git a/src/historial.js b/src/historial.js
index b988b5c..d89c12f 100644
--- a/src/historial.js
+++ b/src/historial.js
@@ -1,26 +1,7 @@
+// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
+import { protegerPagina } from './sesion.js';
 import { obtenerPartidos, eliminarPartido, actualizarPartido } from './api.js';
 
-// [IA] inicio ia/2026-10-28_hectorcelis_integracion-y-rutas.md
-function protegerHistorial() {
-    const usuarioActivo = localStorage.getItem('usuarioLogueado');
-    if (!usuarioActivo) {
-        alert('Acceso denegado: Debes iniciar sesión para ver el historial.');
-        // Usamos replace() para que no puedan volver con el botón "Atrás"
-        window.location.replace('login.html');
-    }
-}
-
-// 1. Ejecutar inmediatamente al cargar el script
-protegerHistorial();
-
-// 2. Ejecutar si el usuario usa el botón "Atrás" y carga desde la caché (Bfcache)
-window.addEventListener('pageshow', (event) => {
-    if (event.persisted) {
-        protegerHistorial();
-    }
-});
-// [IA] fin
-
 // ---------- Utilidades ----------
 // [IA] inicio · ia/2026-11-11_vicenteflores1_capa-de-datos.md
 function escapar(valor) {
@@ -104,7 +85,8 @@ function crearTarjeta(partido) {
                 ${escapar(partido.incidencias)}
             </p>
 
-            <footer class="mt-5 flex gap-3 border-t border-slate-100 pt-4">
+            <footer class="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
+                <a class="underline" href="detalle.html?id=${encodeURIComponent(partido.id)}">Ver detalle</a>
                 <button type="button" data-accion="editar" data-id="${id}"
                         class="rounded-lg border border-emerald-700 px-3 py-1.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500">Editar</button>
                 <button type="button" data-accion="eliminar" data-id="${id}"
@@ -239,17 +221,20 @@ function abrirEliminar(id) {
 
 async function confirmarEliminar() {
     const boton = document.querySelector('#confirmar-eliminar');
+    document.querySelector('#cancelar-eliminar').disabled = true;
     boton.disabled = true;
     boton.textContent = 'Eliminando...';
 
-    const respuesta = await eliminarPartido(idPendiente);
+    const id = idPendiente;
+    const respuesta = await eliminarPartido(id);
 
     boton.disabled = false;
     boton.textContent = 'Eliminar';
+    document.querySelector('#cancelar-eliminar').disabled = false;
     modalEliminar.close();
 
     if (respuesta.ok) {
-        partidos = partidos.filter((p) => String(p.id) !== String(idPendiente));
+        partidos = partidos.filter((p) => String(p.id) !== String(id));
         pintarLista();
         mostrarToast('Acta eliminada correctamente');
     } else {
@@ -318,8 +303,10 @@ async function guardarEdicion(e) {
     const boton = document.querySelector('#guardar-editar');
     boton.disabled = true;
     boton.textContent = 'Guardando...';
+    document.querySelector('#cancelar-editar').disabled = true;
 
-    const respuesta = await actualizarPartido(idPendiente, {
+    const id = idPendiente;
+    const respuesta = await actualizarPartido(id, {
         goles: {
             local: Number(document.querySelector('#editar-goles-local').value),
             visitante: Number(document.querySelector('#editar-goles-visitante').value)
@@ -329,10 +316,11 @@ async function guardarEdicion(e) {
 
     boton.disabled = false;
     boton.textContent = 'Guardar cambios';
+    document.querySelector('#cancelar-editar').disabled = false;
     modalEditar.close();
 
     if (respuesta.ok) {
-        partidos = partidos.map((p) => (String(p.id) === String(idPendiente) ? respuesta.data : p));
+        partidos = partidos.map((p) => (String(p.id) === String(id) ? respuesta.data : p));
         pintarLista();
         mostrarToast('Acta actualizada correctamente');
     } else {
@@ -343,15 +331,11 @@ async function guardarEdicion(e) {
 
 // ---------- Inicio ----------
 document.addEventListener('DOMContentLoaded', () => {
-    const btnCerrarSesion = document.querySelector('#btn-cerrar-sesion');
-    if (btnCerrarSesion) {
-        btnCerrarSesion.addEventListener('click', (e) => {
-            e.preventDefault();
-            localStorage.removeItem('usuarioLogueado');
-            window.location.replace('index.html');
-        });
+    if (!protegerPagina()) return;
+    if (new URLSearchParams(location.search).has('guardado')) {
+        mostrarToast('Acta guardada correctamente.');
+        history.replaceState(null, '', 'historial.html');
     }
-
     contenedor = document.querySelector('#contenedor-historial');
     if (!contenedor) return;
 
@@ -382,10 +366,12 @@ document.addEventListener('DOMContentLoaded', () => {
     document.querySelector('#form-editar').addEventListener('submit', guardarEdicion);
 
     [modalEliminar, modalEditar].forEach((modal) => {
+        modal.addEventListener('cancel', e => { if (modal.querySelector('button:disabled')) e.preventDefault(); });
         modal.addEventListener('click', (e) => {
-            if (e.target === modal) modal.close();
+            if (e.target === modal && !modal.querySelector('button:disabled')) modal.close();
         });
     });
 
     cargarHistorial();
-});
\ No newline at end of file
+});
+// [IA] fin
```

### src/api.js

```diff
diff --git a/src/api.js b/src/api.js
index 3921056..c75e303 100644
--- a/src/api.js
+++ b/src/api.js
@@ -1,204 +1,116 @@
-const simularLatencia = () => {
-    const tiempo = Math.floor(Math.random() * 500) + 300;
-    return new Promise((resolve) => setTimeout(resolve, tiempo));
-};
-
-export async function obtenerEquipos() {
-    await simularLatencia();
-
+// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
+// Mocks de la E2. Todas las operaciones públicas pasan por servicio().
+const normalizar = correo => String(correo ?? '').trim().toLowerCase();
+const exito = (data, status = 200) => ({ ok: true, status, data, error: null });
+const fallo = (status, error) => ({ ok: false, status, data: null, error });
+
+async function servicio(operacion) {
+    await new Promise(resolve => setTimeout(resolve, 300 + Math.floor(Math.random() * 501)));
     try {
-        const respuesta = await fetch('/mocks/equipos.json');
-        
-        if (!respuesta.ok) {
-            return {
-                ok: false,
-                status: respuesta.status,
-                error: 'No se pudo cargar la lista de equipos'
-            };
-        }
-
-        const equipos = await respuesta.json();
-        return {
-            ok: true,
-            status: 200,
-            data: equipos
-        };
-    } catch (error) {
-        return {
-            ok: false,
-            status: 500,
-            error: 'Error de conexión simulado'
-        };
+        if (new URLSearchParams(location.search).get('error') === '1' || localStorage.getItem('forzarError') === '1')
+            return fallo(500, 'Error simulado del servidor');
+        return await operacion();
+    } catch {
+        return fallo(500, 'No se pudieron cargar o guardar los datos. Inténtalo de nuevo.');
     }
 }
 
-export async function iniciarSesion(correo, contrasena) {
-    await simularLatencia();
-
-    try {
-        const respuesta = await fetch('/mocks/usuarios.json');
-        const usuariosMock = await respuesta.json();
-
-        const usuariosLocales = JSON.parse(localStorage.getItem('usuarios')) || [];
-        const todosLosUsuarios = [...usuariosMock, ...usuariosLocales];
-
-        const usuarioEncontrado = todosLosUsuarios.find(
-            (u) => u.correo === correo && u.contrasena === contrasena
-        );
-
-        if (usuarioEncontrado) {
-            return {
-                ok: true,
-                status: 200,
-                data: {
-                    id: usuarioEncontrado.id,
-                    nombre: usuarioEncontrado.nombre,
-                    correo: usuarioEncontrado.correo
-                }
-            };
-        }
-
-        return {
-            ok: false,
-            status: 401,
-            error: 'Correo o contraseña incorrectos'
-        };
-    } catch (error) {
-        return {
-            ok: false,
-            status: 500,
-            error: 'Error al intentar iniciar sesión'
-        };
-    }
+async function mock(recurso) {
+    const respuesta = await fetch('/mocks/' + recurso + '.json');
+    if (!respuesta.ok) throw new Error('Error al leer ' + recurso);
+    return respuesta.json();
 }
 
-export async function registrarUsuario(nuevoUsuario) {
-    await simularLatencia();
-
-    try {
-        const usuariosLocales = JSON.parse(localStorage.getItem('usuarios')) || [];
-        
-        const usuarioGuardado = {
-            id: Date.now(),
-            ...nuevoUsuario
-        };
-
-        usuariosLocales.push(usuarioGuardado);
-        localStorage.setItem('usuarios', JSON.stringify(usuariosLocales));
-
-        return {
-            ok: true,
-            status: 201,
-            data: usuarioGuardado
-        };
-    } catch (error) {
-        return {
-            ok: false,
-            status: 500,
-            error: 'Error al guardar el usuario'
-        };
-    }
+function locales(clave) {
+    const valor = JSON.parse(localStorage.getItem(clave) ?? '[]');
+    if (!Array.isArray(valor)) throw new Error('Datos locales inválidos');
+    return valor;
 }
 
-const CLAVE_PARTIDOS = 'historialPartidos';
-const CLAVE_SEMBRADO = 'historialSembrado';
-
-// [IA] inicio · ia/2026-11-11_vicenteflores1_capa-de-datos.md
-function fallaForzada() {
-    const porUrl = new URLSearchParams(window.location.search).get('error') === '1';
-    return porUrl || localStorage.getItem('forzarError') === '1';
-}
-// [IA] fin
-function leerPartidos() {
-    try {
-        return JSON.parse(localStorage.getItem(CLAVE_PARTIDOS)) || [];
-    } catch (error) {
-        return [];
-    }
+function perfilPublico(usuario) {
+    const { contrasena, ...perfil } = usuario;
+    return perfil;
 }
 
-function escribirPartidos(lista) {
-    localStorage.setItem(CLAVE_PARTIDOS, JSON.stringify(lista));
+export function obtenerEquipos() {
+    return servicio(async () => exito(await mock('equipos')));
 }
 
-// [IA] inicio · ia/2026-11-11_vicenteflores1_capa-de-datos.md
-async function sembrarPartidos() {
-    if (localStorage.getItem(CLAVE_SEMBRADO)) return;
-
-    const respuesta = await fetch('/mocks/partidos.json');
-    if (!respuesta.ok) throw new Error('No se pudo leer partidos.json');
-
-    const ejemplos = await respuesta.json();
-    escribirPartidos([...ejemplos, ...leerPartidos()]);
-    localStorage.setItem(CLAVE_SEMBRADO, '1');
+export function iniciarSesion(correo, contrasena) {
+    return servicio(async () => {
+        const usuarios = [...await mock('usuarios'), ...locales('usuarios')];
+        const usuario = usuarios.find(u => normalizar(u.correo) === normalizar(correo) && u.contrasena === contrasena);
+        return usuario ? exito(perfilPublico(usuario)) : fallo(401, 'Correo o contraseña incorrectos');
+    });
 }
-// [IA] fin
-export async function obtenerPartidos() {
-    await simularLatencia();
-
-    if (fallaForzada()) {
-        return { ok: false, status: 500, error: 'Error simulado del servidor' };
-    }
 
-    try {
-        await sembrarPartidos();
-        return { ok: true, status: 200, data: leerPartidos() };
-    } catch (error) {
-        return { ok: false, status: 500, error: 'No se pudo cargar el historial de partidos' };
-    }
+export function registrarUsuario(datos) {
+    return servicio(async () => {
+        const base = await mock('usuarios');
+        const propios = locales('usuarios');
+        const correo = normalizar(datos.correo);
+        if (!correo || !datos.nombre?.trim() || !datos.contrasena || datos.contrasena.length < 6)
+            return fallo(400, 'Revisa el nombre, correo y contraseña (mínimo 6 caracteres).');
+        if ([...base, ...propios].some(u => normalizar(u.correo) === correo))
+            return fallo(409, 'Ese correo ya está registrado.');
+        const usuario = { ...datos, correo, nombre: datos.nombre.trim(), id: crypto.randomUUID() };
+        localStorage.setItem('usuarios', JSON.stringify([...propios, usuario]));
+        return exito(perfilPublico(usuario), 201);
+    });
 }
 
-export async function eliminarPartido(id) {
-    await simularLatencia();
-
-    if (fallaForzada()) {
-        return { ok: false, status: 500, error: 'Error simulado del servidor' };
-    }
-
-    const partidos = leerPartidos();
-    if (!partidos.some((p) => String(p.id) === String(id))) {
-        return { ok: false, status: 404, error: 'El partido no existe' };
+const clave = 'historialPartidos';
+let cargaInicial;
+async function cargarPartidos() {
+    if (!localStorage.getItem('historialSembrado')) {
+        cargaInicial ??= mock('partidos').then(ejemplos => {
+            if (localStorage.getItem('historialSembrado')) return;
+            const previos = locales(clave);
+            const ids = new Set(previos.map(p => String(p.id)));
+            localStorage.setItem(clave, JSON.stringify([...ejemplos.filter(p => !ids.has(String(p.id))), ...previos]));
+            localStorage.setItem('historialSembrado', '1');
+        }).finally(() => { cargaInicial = undefined; });
+        await cargaInicial;
     }
-
-    escribirPartidos(partidos.filter((p) => String(p.id) !== String(id)));
-    return { ok: true, status: 200, data: { id } };
+    return locales(clave);
 }
-// [IA] inicio · ia/2026-11-11_vicenteflores1_capa-de-datos.md
-export async function actualizarPartido(id, cambios) {
-    await simularLatencia();
-
-    if (fallaForzada()) {
-        return { ok: false, status: 500, error: 'Error simulado del servidor' };
-    }
-
-    const partidos = leerPartidos();
-    const indice = partidos.findIndex((p) => String(p.id) === String(id));
 
-    if (indice === -1) {
-        return { ok: false, status: 404, error: 'El partido no existe' };
-    }
+export function obtenerPartidos() {
+    return servicio(async () => exito(await cargarPartidos()));
+}
 
-    partidos[indice] = { ...partidos[indice], ...cambios };
-    escribirPartidos(partidos);
-    return { ok: true, status: 200, data: partidos[indice] };
+export function obtenerPartido(id) {
+    return servicio(async () => {
+        const partido = (await cargarPartidos()).find(p => String(p.id) === String(id));
+        return partido ? exito(partido) : fallo(404, 'El partido no existe.');
+    });
 }
-// [IA] fin
-export async function guardarPartido(datosPartido) {
-    await simularLatencia();
 
-    if (fallaForzada()) {
-        return { ok: false, status: 500, error: 'Error simulado del servidor' };
-    }
+export function guardarPartido(datos) {
+    return servicio(async () => {
+        await cargarPartidos();
+        const partido = { ...datos, id: crypto.randomUUID(), fecha: new Date().toISOString() };
+        localStorage.setItem(clave, JSON.stringify([...locales(clave), partido]));
+        return exito(partido, 201);
+    });
+}
 
-    try {
-        const nuevoPartido = {
-            id: Date.now(),
-            fecha: new Date().toISOString(),
-            ...datosPartido
-        };
-        escribirPartidos([...leerPartidos(), nuevoPartido]);
-        return { ok: true, status: 201, data: nuevoPartido };
-    } catch (error) {
-        return { ok: false, status: 500, error: 'Error al guardar el acta.' };
-    }
+function modificarPartido(id, cambios) {
+    return servicio(async () => {
+        await cargarPartidos();
+        const partidos = locales(clave);
+        const indice = partidos.findIndex(p => String(p.id) === String(id));
+        if (indice < 0) return fallo(404, 'El partido no existe.');
+        let resultado = { id };
+        if (cambios === null) partidos.splice(indice, 1);
+        else {
+            resultado = { ...partidos[indice], goles: cambios.goles, incidencias: cambios.incidencias };
+            partidos[indice] = resultado;
+        }
+        localStorage.setItem(clave, JSON.stringify(partidos));
+        return exito(resultado);
+    });
 }
+export function actualizarPartido(id, cambios) { return modificarPartido(id, cambios); }
+export function eliminarPartido(id) { return modificarPartido(id, null); }
+// [IA] fin
```

### vite.config.js

```diff
diff --git a/vite.config.js b/vite.config.js
index c1a1e87..759d703 100644
--- a/vite.config.js
+++ b/vite.config.js
@@ -1,7 +1,20 @@
+// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
+import { readFile } from 'node:fs/promises';
+import tailwindcss from '@tailwindcss/vite';
 import { defineConfig } from 'vite';
 import { resolve } from 'path';
 
 export default defineConfig({
+  appType: 'mpa',
+  plugins: [tailwindcss(), {
+    name: 'pagina-no-encontrada',
+    configureServer(server) {
+      return () => server.middlewares.use(sinRuta('404.html', server));
+    },
+    configurePreviewServer(server) {
+      return () => server.middlewares.use(sinRuta('dist/404.html'));
+    }
+  }],
   server: {
     port: 5173,
     strictPort: true
@@ -10,15 +23,31 @@ export default defineConfig({
   build: {
     rollupOptions: {
       input: {
-        main: resolve(__dirname, 'index.html'),
-        login: resolve(__dirname, 'login.html'),
-        registro: resolve(__dirname, 'registro.html'),
-        dashboard: resolve(__dirname, 'dashboard.html'),
-        partido: resolve(__dirname, 'partido.html'),
-        partidos: resolve(__dirname, 'partidos.html'),
-        historial: resolve(__dirname, 'historial.html'),
-        error404: resolve(__dirname, '404.html')
+        main: resolve(import.meta.dirname, 'index.html'),
+        login: resolve(import.meta.dirname, 'login.html'),
+        registro: resolve(import.meta.dirname, 'registro.html'),
+        dashboard: resolve(import.meta.dirname, 'dashboard.html'),
+        partido: resolve(import.meta.dirname, 'partido.html'),
+        partidos: resolve(import.meta.dirname, 'partidos.html'),
+        historial: resolve(import.meta.dirname, 'historial.html'),
+        perfil: resolve(import.meta.dirname, 'perfil.html'),
+        detalle: resolve(import.meta.dirname, 'detalle.html'),
+        error404: resolve(import.meta.dirname, '404.html')
       }
     }
   }
-});
\ No newline at end of file
+});
+function sinRuta(archivo, server) {
+  return async (req, res, next) => {
+    if (req.method !== 'GET' || !req.headers.accept?.includes('text/html')) return next();
+    try {
+      let html = await readFile(resolve(import.meta.dirname, archivo), 'utf8');
+      if (server) html = await server.transformIndexHtml('/404.html', html);
+      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
+      res.end(html);
+    } catch (error) {
+      next(error);
+    }
+  };
+}
+// [IA] fin
```

### detalle.html

```diff
+
+<!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
+<html lang="es">
+<head>
+  <meta charset="UTF-8">
+  <meta name="viewport" content="width=device-width, initial-scale=1.0">
+  <title>Detalle del partido - Acta Digital</title>
+  <link rel="stylesheet" href="src/style.css">
+  <script type="module" src="/src/alpine.js"></script>
+</head>
+<body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
+
+  <!-- [IA] inicio · ia/2026-11-08_vicenteflores1_estilos-html-e2.md -->
+  <header class="sticky top-0 z-10 bg-emerald-800 text-white shadow"
+          x-data="{ abierto: false }"
+          @keydown.escape.window="abierto = false">
+  <!-- [IA] fin -->
+
+    <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between px-4 py-3">
+      <a href="dashboard.html" class="text-lg font-bold">⚽ Acta Digital</a>
+
+      <!-- [IA] inicio · ia/2026-11-08_vicenteflores1_estilos-html-e2.md -->
+      <!-- Botón hamburguesa: solo se ve en celular -->
+      <button type="button" aria-label="Abrir menú" aria-controls="menu-principal"
+              class="rounded p-2 text-2xl transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:hidden"
+              @click="abierto = !abierto" :aria-expanded="abierto">☰</button>
+
+      <!-- Un solo menú: en celular se abre y se cierra, en escritorio siempre se ve -->
+      <nav id="menu-principal" aria-label="Principal" x-cloak
+           :class="abierto ? '' : 'max-md:hidden'"
+           class="flex w-full flex-col gap-1 pt-3 md:w-auto md:flex-row md:items-center md:gap-2 md:pt-0">
+      <!-- [IA] fin -->
+
+        <a href="dashboard.html"
+           class="rounded-lg hover:bg-emerald-700 px-3 py-2 font-semibold">Dashboard</a>
+        <a href="partido.html"
+           class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Nuevo partido</a>
+        <a href="historial.html"
+           class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Historial</a>
+        <a href="perfil.html" class="rounded-lg px-3 py-2 hover:bg-emerald-700">Perfil</a>
+        <a href="index.html" id="btn-cerrar-sesion"
+           class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:ml-4 md:border md:border-white/40">Cerrar sesión</a>
+      </nav>
+    </div>
+  </header>
+
+  <!-- [IA] inicio · ia/2026-11-08_vicenteflores1_estilos-html-e2.md -->
+  <main class="mx-auto w-full max-w-3xl flex-1 p-5">
+    <h1 class="text-3xl font-bold text-emerald-900">Detalle del partido</h1>
+    <p role="status" id="estado"></p>
+    <dl id="ficha" class="mt-5 grid gap-3 rounded-xl bg-white p-5 shadow"></dl>
+    <button id="reintentar" hidden>Reintentar</button>
+    <a class="mt-5 inline-block underline" href="historial.html">Ir al historial</a>
+  </main>
+
+  <footer class="py-6 text-center text-sm text-slate-500">
+    <p>Sistema de Acta Digital para Árbitros de Fútbol</p>
+  </footer>
+
+  <script type="module" src="src/ficha.js"></script>
+</body>
+</html>
+<!-- [IA] fin -->
```

### perfil.html

```diff
+
+<!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
+<html lang="es">
+<head>
+  <meta charset="UTF-8">
+  <meta name="viewport" content="width=device-width, initial-scale=1.0">
+  <title>Perfil del árbitro - Acta Digital</title>
+  <link rel="stylesheet" href="src/style.css">
+  <script type="module" src="/src/alpine.js"></script>
+</head>
+<body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
+
+  <!-- [IA] inicio · ia/2026-11-08_vicenteflores1_estilos-html-e2.md -->
+  <header class="sticky top-0 z-10 bg-emerald-800 text-white shadow"
+          x-data="{ abierto: false }"
+          @keydown.escape.window="abierto = false">
+  <!-- [IA] fin -->
+
+    <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between px-4 py-3">
+      <a href="dashboard.html" class="text-lg font-bold">⚽ Acta Digital</a>
+
+      <!-- [IA] inicio · ia/2026-11-08_vicenteflores1_estilos-html-e2.md -->
+      <!-- Botón hamburguesa: solo se ve en celular -->
+      <button type="button" aria-label="Abrir menú" aria-controls="menu-principal"
+              class="rounded p-2 text-2xl transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:hidden"
+              @click="abierto = !abierto" :aria-expanded="abierto">☰</button>
+
+      <!-- Un solo menú: en celular se abre y se cierra, en escritorio siempre se ve -->
+      <nav id="menu-principal" aria-label="Principal" x-cloak
+           :class="abierto ? '' : 'max-md:hidden'"
+           class="flex w-full flex-col gap-1 pt-3 md:w-auto md:flex-row md:items-center md:gap-2 md:pt-0">
+      <!-- [IA] fin -->
+
+        <a href="dashboard.html"
+           class="rounded-lg hover:bg-emerald-700 px-3 py-2 font-semibold">Dashboard</a>
+        <a href="partido.html"
+           class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Nuevo partido</a>
+        <a href="historial.html"
+           class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Historial</a>
+        <a href="perfil.html" aria-current="page" class="rounded-lg px-3 py-2 hover:bg-emerald-700">Perfil</a>
+        <a href="index.html" id="btn-cerrar-sesion"
+           class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:ml-4 md:border md:border-white/40">Cerrar sesión</a>
+      </nav>
+    </div>
+  </header>
+
+  <!-- [IA] inicio · ia/2026-11-08_vicenteflores1_estilos-html-e2.md -->
+  <main class="mx-auto w-full max-w-3xl flex-1 p-5">
+    <h1 class="text-3xl font-bold text-emerald-900">Perfil del árbitro</h1>
+    <p role="status" id="estado"></p>
+    <dl id="ficha" class="mt-5 grid gap-3 rounded-xl bg-white p-5 shadow"></dl>
+    <button id="reintentar" hidden>Reintentar</button>
+    <a class="mt-5 inline-block underline" href="historial.html">Ir al historial</a>
+  </main>
+
+  <footer class="py-6 text-center text-sm text-slate-500">
+    <p>Sistema de Acta Digital para Árbitros de Fútbol</p>
+  </footer>
+
+  <script type="module" src="src/ficha.js"></script>
+</body>
+</html>
+<!-- [IA] fin -->
```

### registro.html

```diff
diff --git a/registro.html b/registro.html
index ce3f524..12200f1 100644
--- a/registro.html
+++ b/registro.html
@@ -1,12 +1,12 @@
 <!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
 <html lang="es">
 <head>
   <meta charset="UTF-8">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Registro</title>
   <link rel="stylesheet" href="src/style.css">
-  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
-  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
+  <script type="module" src="/src/alpine.js"></script>
 </head>
 <body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
 
@@ -66,7 +66,7 @@
         <label for="contrasena" class="mb-1 block text-sm font-semibold">Contraseña</label>
         <div class="relative">
           <input type="password" :type="ver ? 'text' : 'password'" id="contrasena" name="contrasena"
-                 placeholder="********" required autocomplete="new-password"
+                 placeholder="********" required minlength="6" autocomplete="new-password"
                  class="w-full rounded-lg border border-slate-300 py-2 pl-3 pr-24 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
           <button type="button" @click="ver = !ver" :aria-pressed="ver"
                   x-text="ver ? 'Ocultar' : 'Mostrar'"
@@ -95,4 +95,5 @@
 
   <script type="module" src="src/main.js"></script>
 </body>
-</html>
\ No newline at end of file
+</html>
+<!-- [IA] fin -->
\ No newline at end of file
```

### partidos.html

```diff
diff --git a/partidos.html b/partidos.html
index bf05185..0285922 100644
--- a/partidos.html
+++ b/partidos.html
@@ -1,12 +1,12 @@
 <!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
 <html lang="es">
 <head>
   <meta charset="UTF-8">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Acta de Partido</title>
   <link rel="stylesheet" href="/src/style.css">
-  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
-  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
+  <script type="module" src="/src/alpine.js"></script>
 </head>
 <body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
 
@@ -16,8 +16,9 @@
       <button type="button" aria-label="Abrir menú" aria-controls="menu-principal" class="rounded p-2 text-2xl transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:hidden" @click="abierto = !abierto" :aria-expanded="abierto">☰</button>
       <nav id="menu-principal" aria-label="Principal" x-cloak :class="abierto ? '' : 'max-md:hidden'" class="flex w-full flex-col gap-1 pt-3 md:w-auto md:flex-row md:items-center md:gap-2 md:pt-0">
         <a href="dashboard.html" class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Dashboard</a>
-        <a href="partido.html" class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Nuevo partido</a>
+        <a aria-current="step" href="partido.html" class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Nuevo partido</a>
         <a href="historial.html" class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Historial</a>
+        <a href="perfil.html" class="rounded-lg px-3 py-2 hover:bg-emerald-700">Perfil</a>
         <a href="index.html" id="btn-cerrar-sesion" class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:ml-4 md:border md:border-white/40">Cerrar sesión</a>
       </nav>
     </div>
@@ -35,11 +36,11 @@
         <div class="grid gap-5 sm:grid-cols-2">
           <div>
             <label for="goles-eq1" class="mb-1 block text-sm font-semibold text-slate-700">Equipo 1 (Local)</label>
-            <input type="number" id="goles-eq1" min="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
+            <input type="number" id="goles-eq1" min="0" required step="1" value="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
           </div>
           <div>
             <label for="goles-eq2" class="mb-1 block text-sm font-semibold text-slate-700">Equipo 2 (Visitante)</label>
-            <input type="number" id="goles-eq2" min="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
+            <input type="number" id="goles-eq2" min="0" required step="1" value="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
           </div>
         </div>
       </fieldset>
@@ -50,11 +51,11 @@
         <div class="grid gap-5 sm:grid-cols-2">
           <div>
             <label for="amarillas-eq1" class="mb-1 block text-sm font-semibold text-slate-700">Equipo 1 (Local)</label>
-            <input type="number" id="amarillas-eq1" min="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
+            <input type="number" id="amarillas-eq1" min="0" required step="1" value="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
           </div>
           <div>
             <label for="amarillas-eq2" class="mb-1 block text-sm font-semibold text-slate-700">Equipo 2 (Visitante)</label>
-            <input type="number" id="amarillas-eq2" min="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
+            <input type="number" id="amarillas-eq2" min="0" required step="1" value="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
           </div>
         </div>
       </fieldset>
@@ -65,11 +66,11 @@
         <div class="grid gap-5 sm:grid-cols-2">
           <div>
             <label for="rojas-eq1" class="mb-1 block text-sm font-semibold text-slate-700">Equipo 1 (Local)</label>
-            <input type="number" id="rojas-eq1" min="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
+            <input type="number" id="rojas-eq1" min="0" required step="1" value="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
           </div>
           <div>
             <label for="rojas-eq2" class="mb-1 block text-sm font-semibold text-slate-700">Equipo 2 (Visitante)</label>
-            <input type="number" id="rojas-eq2" min="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
+            <input type="number" id="rojas-eq2" min="0" required step="1" value="0" placeholder="0" class="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200">
           </div>
         </div>
       </fieldset>
@@ -142,4 +143,5 @@
 
   <script type="module" src="/src/partidos.js"></script>
 </body>
-</html>
\ No newline at end of file
+</html>
+<!-- [IA] fin -->
\ No newline at end of file
```

### partido.html

```diff
diff --git a/partido.html b/partido.html
index 6a39793..b468fb1 100644
--- a/partido.html
+++ b/partido.html
@@ -1,4 +1,5 @@
 <!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
 <html lang="es">
 <head>
   <meta charset="UTF-8">
@@ -6,8 +7,7 @@
   <title>Selección de Equipos</title>
   <link rel="stylesheet" href="/src/style.css">
   <!-- [IA] inicio · ia/2026-11-09_daniev29_vistas-partido.md -->
-  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
-  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
+  <script type="module" src="/src/alpine.js"></script>
   <!-- [IA] fin -->
 </head>
 <body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
@@ -32,6 +32,7 @@
            class="rounded-lg bg-emerald-900 px-3 py-2 font-semibold">Nuevo partido</a>
         <a href="historial.html"
            class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Historial</a>
+        <a href="perfil.html" class="rounded-lg px-3 py-2 hover:bg-emerald-700">Perfil</a>
         <a href="index.html" id="btn-cerrar-sesion"
            class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:ml-4 md:border md:border-white/40">Cerrar sesión</a>
       </nav>
@@ -75,4 +76,5 @@
 
   <script type="module" src="/src/main.js"></script>
 </body>
-</html>
\ No newline at end of file
+</html>
+<!-- [IA] fin -->
\ No newline at end of file
```

### login.html

```diff
diff --git a/login.html b/login.html
index f26fdc2..e8fe26b 100644
--- a/login.html
+++ b/login.html
@@ -1,12 +1,12 @@
 <!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
 <html lang="es">
 <head>
   <meta charset="UTF-8">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Iniciar Sesión</title>
   <link rel="stylesheet" href="src/style.css">
-  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
-  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
+  <script type="module" src="/src/alpine.js"></script>
 </head>
 <body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
 
@@ -48,4 +48,5 @@
 
   <script type="module" src="src/main.js"></script>
 </body>
-</html>
\ No newline at end of file
+</html>
+<!-- [IA] fin -->
\ No newline at end of file
```

### index.html

```diff
diff --git a/index.html b/index.html
index 18e2d8b..fbbc9d7 100644
--- a/index.html
+++ b/index.html
@@ -1,4 +1,5 @@
 <!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
 <html lang="es">
 <head>
   <meta charset="UTF-8">
@@ -6,8 +7,7 @@
   <title>Acta Digital para Árbitros</title>
   <meta name="description" content="Registra los acontecimientos de un partido.">
   <link rel="stylesheet" href="/src/style.css">
-  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
-  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
+  <script type="module" src="/src/alpine.js"></script>
 </head>
 <body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
 
@@ -50,4 +50,5 @@
     <p>Sistema de Acta Digital para Árbitros de Fútbol</p>
   </footer>
 </body>
-</html>
\ No newline at end of file
+</html>
+<!-- [IA] fin -->
\ No newline at end of file
```

### historial.html

```diff
diff --git a/historial.html b/historial.html
index d99a9e2..ca7dd7c 100644
--- a/historial.html
+++ b/historial.html
@@ -1,5 +1,6 @@
 ```html
 <!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
 <html lang="es">
 <head>
   <meta charset="UTF-8">
@@ -8,8 +9,7 @@
   <link rel="stylesheet" href="/src/style.css">
 
     <!-- [IA] inicio · ia/2026-11-11_vicenteflores1_capa-de-datos.md -->
-  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
-  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
+  <script type="module" src="/src/alpine.js"></script>
   <!-- [IA] fin -->
 </head>
 
@@ -41,6 +41,7 @@
         <a href="historial.html" aria-current="page"
            class="rounded-lg bg-emerald-900 px-3 py-2 font-semibold">Historial</a>
 
+        <a href="perfil.html" class="rounded-lg px-3 py-2 hover:bg-emerald-700">Perfil</a>
         <a href="index.html" id="btn-cerrar-sesion"
            class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:ml-4 md:border md:border-white/40">Cerrar sesión</a>
       </nav>
@@ -159,3 +160,4 @@
 
 </body>
 </html>
+<!-- [IA] fin -->
```

### dashboard.html

```diff
diff --git a/dashboard.html b/dashboard.html
index 7011d27..a26280a 100644
--- a/dashboard.html
+++ b/dashboard.html
@@ -1,13 +1,13 @@
 
 <!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
 <html lang="es">
 <head>
   <meta charset="UTF-8">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Dashboard - Acta Digital</title>
   <link rel="stylesheet" href="src/style.css">
-  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
-  <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
+  <script type="module" src="/src/alpine.js"></script>
 </head>
 <body class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
 
@@ -38,6 +38,7 @@
            class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Nuevo partido</a>
         <a href="historial.html"
            class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white">Historial</a>
+        <a href="perfil.html" class="rounded-lg px-3 py-2 hover:bg-emerald-700">Perfil</a>
         <a href="index.html" id="btn-cerrar-sesion"
            class="rounded-lg px-3 py-2 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-white md:ml-4 md:border md:border-white/40">Cerrar sesión</a>
       </nav>
@@ -50,6 +51,7 @@
   <!-- [IA] fin -->
 
     <h1 class="text-3xl font-bold text-emerald-900">Panel del Árbitro</h1>
+    <p role="status" id="resumen-panel"></p><button type="button" id="reintentar-panel" hidden>Reintentar</button>
 
     <!-- [IA] inicio · ia/2026-11-08_vicenteflores1_estilos-html-e2.md -->
     <p class="mt-2 text-slate-600"
@@ -86,3 +88,4 @@
   <script type="module" src="src/main.js"></script>
 </body>
 </html>
+<!-- [IA] fin -->
```

### 404.html

```diff
diff --git a/404.html b/404.html
index 4e777ab..0f45b6d 100644
--- a/404.html
+++ b/404.html
@@ -1,11 +1,11 @@
 <!DOCTYPE html>
+<!-- [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro) -->
 <html lang="es">
 <head>
   <meta charset="UTF-8">
   <meta name="viewport" content="width=device-width, initial-scale=1.0">
   <title>Página no encontrada</title>
   <link rel="stylesheet" href="/src/style.css">
-  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
 </head>
 <body class="flex min-h-screen flex-col items-center justify-center bg-slate-50 text-center text-slate-800">
   
@@ -14,11 +14,12 @@
     <h1 class="text-6xl font-bold text-emerald-900">404</h1>
     <p class="mt-4 text-xl font-semibold text-slate-700">Página no encontrada</p>
     <p class="mt-2 text-slate-500">Lo sentimos, la ruta que buscas no existe o fue movida.</p>
-    <a href="dashboard.html" class="mt-8 inline-block rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
+    <a href="/index.html" class="mt-8 inline-block rounded-lg bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
       Volver al inicio
     </a>
   </main>
   <!-- [IA] fin -->
 
 </body>
-</html>
\ No newline at end of file
+</html>
+<!-- [IA] fin -->
\ No newline at end of file
```

### src/style.css

```diff
diff --git a/src/style.css b/src/style.css
index 84b254a..addf5a4 100644
--- a/src/style.css
+++ b/src/style.css
@@ -1,3 +1,8 @@
+/* [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md */
+@import "tailwindcss";
+@source "../*.html";
+@source "./*.js";
+/* [IA] fin */
 /* [IA] inicio · ia/2026-11-08_vicenteflores1_estilos-html-e2.md */
 /* Estilos propios mínimos. El resto del diseño se hace con Tailwind en el HTML. */
 
```
