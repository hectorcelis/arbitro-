# Acta Digital para árbitros de fútbol
Permite elegir equipos, registrar actas y consultar o corregir los acontecimientos de un partido. Equipo según los registros del proyecto: @hectorcelis, @daniev29 y @VicenteFlores1.

## Iniciar desde una copia limpia
1. Instala Node.js 22.12 o posterior y usa un navegador moderno.
2. Abre una terminal en la carpeta que contiene package.json.
3. Ejecuta `npm ci` y luego `npm run dev`.
4. Abre http://localhost:5173. Cuenta ficticia: **arbitro@correo.cl** y contraseña **123456**. También puedes registrar una cuenta. Hay un único rol de árbitro.
5. Para probar la compilación ejecuta `npm run build` y después `npm run preview`. Abre la dirección indicada por Vite.

La aplicación usa JavaScript modular, Vite, Tailwind CSS y Alpine.js mediante npm. Funciona con un servidor HTTP. Los datos son simulados y se guardan en el navegador del dispositivo. Usa credenciales ficticias.

## Recorrido
Desde Inicio accede a Registro o Login. El Panel muestra la cantidad de actas. En Nuevo partido elige dos equipos, completa el acta y confirma. En Historial busca, filtra, ordena, edita o elimina actas. Ver detalle muestra los cambios y las tarjetas. Perfil muestra los datos de la sesión. La página 404.html permite volver al inicio. Para publicar, configura el servidor para servir esa página con estado 404 en rutas inexistentes.

## Servicios simulados
| Función | Método | Ruta equivalente | Resultado |
|---|---|---|---|
| iniciarSesion | POST | /api/sesion | Perfil o 401 |
| registrarUsuario | POST | /api/usuarios | Usuario creado (201) o correo repetido (409) |
| obtenerEquipos | GET | /api/equipos | Equipos seleccionables |
| obtenerPartidos | GET | /api/partidos | Historial |
| obtenerPartido | GET | /api/partidos/:id | Acta o 404 |
| guardarPartido | POST | /api/partidos | Acta creada (201) |
| actualizarPartido | PATCH | /api/partidos/:id | Goles e incidencias actualizados |
| eliminarPartido | DELETE | /api/partidos/:id | ID eliminado |

Para comprobar el error simulado entra con sesión a historial.html?error=1. Quita el parámetro para recuperar el servicio. Para comprobar el reintento en la misma página, activa forzarError con valor 1 en localStorage, recarga, elimina la clave y pulsa Reintentar.

[Índice de consultas de IA](ia/README.md). Esta copia incluye cambios de revisión posteriores a la entrega original. Los registros anteriores pertenecen al equipo.
