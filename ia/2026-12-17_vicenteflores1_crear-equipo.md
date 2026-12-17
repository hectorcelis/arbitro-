# Validación y creación de equipos

- **Fecha:** 2026-12-17
- **Integrante:** Vicente Flores (@VicenteFlores1)
- **Herramienta y modelo:** ChatGPT (GPT-6)
- **Archivos afectados:** `backend/src/controladores/equipos.js`, función `crearEquipo`, líneas 36–70.

## Objetivo

Completar una función que recibe el nombre de un equipo, rechaza nombres vacíos o repetidos y guarda el nuevo equipo.

## Conversación (texto completo, sin editar)

### Prompt 1

````text
export async function crearEquipo(req, res, next) {
  try {
    const datos = req.body ?? {};
    const nombre = typeof datos.nombre === 'string' ? datos.nombre.trim() : '';

    // 1. Falta: validar si el nombre está vacío y devolver 422

    // 2. Falta: buscar si ya existe un equipo con ese nombre y devolver 409

    // 3. Falta: crear el equipo en la base de datos y devolver 201 con { data: equipo }

  } catch (error) {
    next(error);
  }
}

me ayudas a completar esta funcion? Le faltan esas 3 partes que deje comentadas, la idea es validar q el nombre no venga vacio, revisar q no este repetido en la bd y crearlo. Cuando termines explicame q fue lo q implementaste porfa.
````

### Respuesta 1

````text
```js
export async function crearEquipo(req, res, next) {
  try {
    const datos = req.body ?? {};
    const nombre = typeof datos.nombre === 'string' ? datos.nombre.trim() : '';

    if (!nombre) {
      return res.status(422).json({
        error: 'El nombre del equipo es obligatorio'
      });
    }

    const existente = await Equipo.findOne({
      where: { nombre }
    });

    if (existente) {
      return res.status(409).json({
        error: 'Ya existe un equipo con ese nombre'
      });
    }

    const equipo = await Equipo.create({ nombre });

    return res.status(201).json({ data: equipo });

  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        error: 'Ya existe un equipo con ese nombre'
      });
    }

    next(error);
  }
}
```

### ¿Qué se implementó?

**1. Validación del nombre (422)**

- Comprueba que el nombre no esté vacío.
- Rechaza nombres compuestos únicamente por espacios gracias al `trim()` que ya tenías.
- Rechaza valores que no sean texto.

**2. Comprobación de duplicados (409)**

- `Equipo.findOne()` busca un equipo en la base de datos.
- `where: { nombre }` establece el criterio de búsqueda.
- Si encuentra un equipo con el mismo nombre, devuelve un error 409.

**3. Creación del equipo (201)**

- `Equipo.create({ nombre })` guarda el nuevo equipo en la base de datos.
- Devuelve el equipo creado dentro de `{ data: equipo }`.

**4. Manejo adicional de errores**

- `SequelizeUniqueConstraintError` permite controlar duplicados incluso cuando dos solicitudes intentan registrar simultáneamente el mismo equipo, siempre que exista una restricción de unicidad en la base de datos.
- `next(error)` deriva los demás errores al middleware correspondiente.

### Respuestas esperadas

| Situación | Código HTTP |
|---|---|
| Nombre vacío | 422 |
| Nombre con espacios únicamente | 422 |
| Nombre repetido | 409 |
| Equipo creado correctamente | 201 |
| Error interno del servidor | 500 |

Se mantiene la estructura original de tu función y los parámetros `req`, `res` y `next`.
````

## Qué se incorporó al proyecto

El código inicial de Vicente ya incluía la función, la lectura del cuerpo, la limpieza del nombre y el manejo general de errores. La IA completó la validación del nombre (422), la consulta de duplicados (409), la creación del equipo (201) y el manejo de conflictos de unicidad (409).

## Verificación

Al preparar este registro, el asistente ejecutó seis pruebas aisladas en Node.js con el modelo y la respuesta HTTP simulados. Pasaron los casos de nombre con espacios, nombre nulo, equipo existente, creación con espacios en los extremos, conflicto de unicidad y propagación de un error inesperado a `next`. Queda pendiente probar la ruta POST con autenticación y la base de datos del proyecto.

Se realizaron pruebas mediante curl en PowerShell contra el servidor local.

- Solicitud sin autenticación: 401 Unauthorized.
- Solicitud con usuario árbitro: 403 Forbidden.
- Nombre vacío: 422 Unprocessable Entity.
- Creación de Deportes Vicente: 201 Created, ID 18.
- Intento de crear un equipo repetido: 409 Conflict.

Todas las pruebas realizadas devolvieron los resultados esperados.