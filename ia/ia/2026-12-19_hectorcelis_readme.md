# README de la Entrega 3

- **Fecha:** 2026-12-19
- **Integrante:** Héctor Celis (@hectorcelis)
- **Herramienta y modelo:** Claude (Claude Opus 5.5)
- **Archivos afectados:** `README.md` (archivo completo). Se eliminó `ia/readme.md`, el README de la Entrega 2 que duplicaba con distinta mayúscula a `ia/README.md`.

## Objetivo

Crear un README corto con las instrucciones para levantar el backend y el frontend, y el contenido mínimo de la sección 10 de la Entrega 3.

## Conversación (texto completo, sin editar)

### Prompt 1

necesito un readme con instrucciones para levantar el server pero que no tenga tantas lineas para poder seguir trabajando

### Respuesta 1

Aquí tienes un README corto, de 64 líneas. Tiene todo lo que pide la sección 10 de la rúbrica (integrantes, tecnologías, instalación, variables, credenciales, endpoints, modelo de datos y enlace a IA), pero compacto, para no sumar muchas líneas al trabajo de las últimas 48 horas.

Crea el archivo en la raíz del proyecto (code README.md), pega esto y guarda:

markdown
<!-- [IA] inicio · ia/2026-12-19_hectorcelis_readme.md -->
# Acta Digital para Árbitros de Fútbol

Aplicación para registrar actas de partidos (goles, tarjetas, cambios e incidencias). Frontend con Vite y API REST propia con Express, Sequelize (SQLite) y JWT.

**Integrantes:** Héctor Celis (@hectorcelis) · Vicente Flores (@VicenteFlores1) · Daniel Ayala (@daniev29)

**Tecnologías:** Node.js 22.12+, Vite 8, Tailwind CSS 4, Alpine.js 3, Express 5, Sequelize 6 + SQLite (sqlite3), bcryptjs, jsonwebtoken, cors.

## Instalación y ejecución

```bash
git clone https://github.com/hectorcelis/arbitro- && cd arbitro-
# Terminal 1: backend
cd backend && npm install && cp .env.example .env   # completar JWT_SECRETO y ADMIN_PRUEBA_CLAVE
npm run sembrar   # borra y recrea la base con los datos de prueba
npm run dev       # API en http://localhost:3000
# Terminal 2: frontend (desde la raíz)
npm install && cp .env.example .env && npm run dev   # http://localhost:5173
```

## Variables de entorno

| Archivo | Variable | Para qué sirve |
|---|---|---|
| backend/.env | `PUERTO` | Puerto de la API (3000) |
| backend/.env | `JWT_SECRETO` | Firma de los tokens JWT |
| backend/.env | `JWT_EXPIRA` | Duración del token (2h) |
| backend/.env | `ORIGEN_FRONTEND` | Origen permitido por CORS (http://localhost:5173) |
| backend/.env | `ADMIN_PRUEBA_CLAVE` | Contraseña del admin que crea la siembra |
| .env | `VITE_API_MODO` / `VITE_API_URL` | `http` y `http://localhost:3000/api` |

## Credenciales de prueba

Árbitro: `arbitro@correo.cl` / `123456` · Admin: `admin@actas.test` / valor de `ADMIN_PRUEBA_CLAVE`.

## API REST

Respuestas: `{ data }`, listados con `{ data, meta: { pagina, limite, total, totalPaginas } }`, errores `{ error, errores }`. Rutas privadas con `Authorization: Bearer <token>`.

| Método | Ruta | Sesión | Respuestas |
|---|---|---|---|
| POST | `/api/auth/registro` · `/api/usuarios` (E2) | No | 201 · 409 · 422 |
| POST | `/api/auth/login` · `/api/sesion` (E2) | No | 200 · 401 · 422 |
| GET | `/api/auth/yo` | Sí | 200 · 401 |
| POST | `/api/auth/logout` | No | 204 |
| GET | `/api/partidos?busqueda&equipo&filtro&orden&pagina&limite` | No | 200 · 400 |
| GET | `/api/partidos/:id` | No | 200 · 400 · 404 |
| POST | `/api/partidos` | Sí | 201 · 401 · 422 |
| PATCH / DELETE | `/api/partidos/:id` | Autor o admin | 200/204 · 400 · 401 · 403 · 404 · 422 |
| GET | `/api/equipos?busqueda&orden&pagina&limite` | No | 200 · 400 |
| GET | `/api/equipos/:id` · `/api/equipos/:id/partidos` | No | 200 · 400 · 404 |
| POST / PATCH / DELETE | `/api/equipos` · `/api/equipos/:id` | Admin | 201/200/204 · 401 · 403 · 404 · 409 · 422 |

Partidos: `filtro` = todos, rojas, empate · `orden` = recientes, antiguos, goles. Pruebas de cada endpoint en `backend/peticiones.http`.

## Modelo de datos

Usuario (nombre, correo único, hash, rol) 1—N Partido (`idArbitro`) · Equipo (nombre único) 1—N Partido como local y como visitante (`idEquipoLocal`, `idEquipoVisitante`). Relaciones en `backend/src/modelos/index.js`.

## Uso de IA

Índice de consultas en [ia/README.md](ia/README.md).
<!-- [IA] fin -->

## Qué se incorporó al proyecto

El README de la Respuesta 1, sin cambios, en la raíz del proyecto. Se eliminó `ia/readme.md`.

## Verificación

Se clonó el repositorio en una carpeta nueva y se siguieron los pasos del README: instalación, copia de `.env`, `npm run sembrar` y `npm run dev` en backend y frontend. Se probó el login de árbitro y de admin, el historial, crear, editar y eliminar actas, el 403 en actas ajenas y el cierre de sesión.