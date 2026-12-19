# Validación del acta y creación de partidos

- **Fecha:** 2026-12-17
- **Integrante:** Héctor Celis (@hectorcelis)
- **Herramienta y modelo:** ChatGPT (GPT-6)
- **Archivos afectados:** `backend/src/controladores/partidos.js`, líneas 26–30, 51–96, 118–158, 165–172 y 180–183 de la versión adjunta.

## Objetivo

Revisar el controlador de partidos, detectar si se pierden datos del acta y corregir las validaciones del servidor. Comprobar que el árbitro guardado corresponda al usuario autenticado.

## Conversación (texto completo, sin editar)

### Prompt 1

````text
import { Partido, Equipo, Usuario } from '../modelos/index.js';

export async function listarPartidos(req, res) {
  try {
    const partidos = await Partido.findAll({
      include: [
        { model: Usuario, as: 'arbitro', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoLocal', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoVisitante', attributes: ['id', 'nombre'] }
      ]
    });

    return res.status(200).json({ data: partidos });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'Error al obtener los partidos'
    });
  }
}

export async function obtenerPartido(req, res) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const partido = await Partido.findByPk(id, {
      include: [
        { model: Usuario, as: 'arbitro', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoLocal' },
        { model: Equipo, as: 'equipoVisitante' },
      ],
    });

    if (!partido) {
      return res.status(404).json({ error: 'Partido no encontrado' });
    }

    res.status(200).json({ data: partido });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}


const esIdValido = (valor) => Number.isInteger(valor) && valor > 0;

// Exige formato AAAA-MM-DD (con o sin hora) y rechaza días inexistentes
function esFechaValida(valor) {
  if (typeof valor !== 'string' || Number.isNaN(Date.parse(valor))) return false;

  const partes = /^(\d{4})-(\d{2})-(\d{2})($|T| )/.exec(valor);
  if (!partes) return false;

  const [, anio, mes, dia] = partes.map(Number);
  return new Date(Date.UTC(anio, mes - 1, dia)).getUTCDate() === dia;
}

const camposEstadisticas = [
  'golesLocal',
  'golesVisitante',
  'amarillasLocal',
  'amarillasVisitante',
  'rojasLocal',
  'rojasVisitante',
];

export async function crearPartido(req, res) {
  try {
    const idArbitro = req.usuario?.id;

    if (!idArbitro) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }

    const body = req.body ?? {};
    const { fecha, idEquipoLocal, idEquipoVisitante } = body;

    if (!esFechaValida(fecha)) {
      return res.status(422).json({ error: 'La fecha es obligatoria y debe ser válida' });
    }

    if (!esIdValido(idEquipoLocal) || !esIdValido(idEquipoVisitante)) {
      return res.status(422).json({ error: 'Los ID de los equipos deben ser enteros positivos' });
    }

    if (idEquipoLocal === idEquipoVisitante) {
      return res.status(422).json({ error: 'Los equipos deben ser diferentes' });
    }

    const estadisticas = {};

    for (const campo of camposEstadisticas) {
      const valor = body[campo];

      // Si no viene, el modelo usa 0
      if (valor === undefined) continue;

      if (!Number.isInteger(valor) || valor < 0) {
        return res.status(422).json({ error: `${campo} debe ser un entero no negativo` });
      }

      estadisticas[campo] = valor;
    }

    const [equipoLocal, equipoVisitante] = await Promise.all([
      Equipo.findByPk(idEquipoLocal),
      Equipo.findByPk(idEquipoVisitante),
    ]);

    if (!equipoLocal || !equipoVisitante) {
      return res.status(422).json({ error: 'Uno o ambos equipos no existen' });
    }

    const partido = await Partido.create({
      fecha,
      idEquipoLocal,
      idEquipoVisitante,
      idArbitro,
      ...estadisticas,
    });

    return res.status(201).json({ data: partido });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
corrige errores del codigo y agregalo al registro de ia si es que tiene errores o cosas faltantes
````

### Respuesta 1

Voy a usar el código que acabas de pegar como punto de partida. Prepararé un registro nuevo con tu mensaje completo, las correcciones y las pruebas, sin consultar GitHub ni modificar el registro anterior.

El controlador omitía `cambios` e `incidencias` al guardar el partido. También corregí la validación de fechas e identificadores y los mensajes por campo. Pasaron 24 pruebas HTTP con Express y SQLite en memoria. Voy a comprobar que el código del registro coincida con el archivo probado.

Corregí `crearPartido` para que guarde los cambios de jugadores y las incidencias. También ajusté la validación de fechas, identificadores y estadísticas. Las respuestas `422` ahora indican qué campos debes corregir.

1. Copia el contenido de partidos-corregido.txt en `backend/src/controladores/partidos.js`. Los bloques modificados están marcados con `[IA]`.
2. Guarda 2026-12-17_hectorcelis_validacion-acta.md en la carpeta `ia/`. Incluye tu mensaje completo, la respuesta, el código y las pruebas.
3. Agrega esta fila a `ia/README.md` en mayúsculas.

```markdown
| 2026-12-17 | @hectorcelis | ChatGPT | Validación del acta y creación de partidos | [Ver](2026-12-17_hectorcelis_validacion-acta.md) |
```

**Pasaron 24 pruebas HTTP** en un entorno temporal. Falta conectar y probar `POST /api/partidos` en tu Codespace. El controlador espera una fecha, los ID de ambos equipos y estadísticas como `golesLocal`. Al conectar el frontend habrá que adaptar los datos del formulario.

### Adjunto de la respuesta 1 — partidos-corregido.txt

```js
import { Partido, Equipo, Usuario } from '../modelos/index.js';

export async function listarPartidos(req, res) {
  try {
    const partidos = await Partido.findAll({
      include: [
        { model: Usuario, as: 'arbitro', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoLocal', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoVisitante', attributes: ['id', 'nombre'] }
      ]
    });

    return res.status(200).json({ data: partidos });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: 'Error al obtener los partidos'
    });
  }
}

export async function obtenerPartido(req, res) {
  try {
    const id = Number(req.params.id);

    // [IA] inicio · ia/2026-12-17_hectorcelis_validacion-acta.md
    if (!/^\d+$/.test(req.params.id) || !esIdValido(id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    // [IA] fin

    const partido = await Partido.findByPk(id, {
      include: [
        { model: Usuario, as: 'arbitro', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoLocal' },
        { model: Equipo, as: 'equipoVisitante' },
      ],
    });

    if (!partido) {
      return res.status(404).json({ error: 'Partido no encontrado' });
    }

    res.status(200).json({ data: partido });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

// [IA] inicio · ia/2026-12-17_hectorcelis_validacion-acta.md
const esIdValido = (valor) => Number.isSafeInteger(valor) && valor > 0;

// Admite AAAA-MM-DD y una hora opcional separada por T o un espacio.
function esFechaValida(valor) {
  if (typeof valor !== 'string') return false;

  const formato = /^\d{4}-\d{2}-\d{2}(?:[T ](?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?)?$/;
  if (!formato.test(valor) || Number.isNaN(Date.parse(valor))) return false;

  // JavaScript puede convertir el 30 de febrero en una fecha de marzo.
  const dia = valor.slice(0, 10);
  return new Date(dia).toISOString().slice(0, 10) === dia;
}

function validarCambios(cambios, errores) {
  const resultado = {};

  if (!cambios || typeof cambios !== 'object' || Array.isArray(cambios)) {
    errores.cambios = 'Los cambios deben ser un objeto.';
    return resultado;
  }

  for (const lado of ['local', 'visitante']) {
    const cambio = cambios[lado];
    if (cambio === undefined) continue;

    if (typeof cambio?.entra !== 'string' || typeof cambio?.sale !== 'string') {
      errores[`cambios.${lado}`] = 'Indica con texto quién entra y quién sale.';
      continue;
    }

    const entra = cambio.entra.trim();
    const sale = cambio.sale.trim();

    if (Boolean(entra) !== Boolean(sale)) {
      errores[`cambios.${lado}`] = 'Completa ambos nombres o deja ambos vacíos.';
      continue;
    }

    resultado[lado] = { entra, sale };
  }

  return resultado;
}
// [IA] fin

const camposEstadisticas = [
  'golesLocal',
  'golesVisitante',
  'amarillasLocal',
  'amarillasVisitante',
  'rojasLocal',
  'rojasVisitante',
];

export async function crearPartido(req, res) {
  try {
    const idArbitro = req.usuario?.id;

    if (!idArbitro) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }

    const body = req.body ?? {};
    const { fecha, idEquipoLocal, idEquipoVisitante } = body;

    // [IA] inicio · ia/2026-12-17_hectorcelis_validacion-acta.md
    const errores = {};
    const { cambios = {}, incidencias = '' } = body;

    if (!esFechaValida(fecha)) {
      errores.fecha = 'Ingresa una fecha válida en formato AAAA-MM-DD, con hora opcional.';
    }

    if (!esIdValido(idEquipoLocal)) {
      errores.idEquipoLocal = 'El ID del equipo local debe ser un entero positivo.';
    }

    if (!esIdValido(idEquipoVisitante)) {
      errores.idEquipoVisitante = 'El ID del equipo visitante debe ser un entero positivo.';
    } else if (idEquipoLocal === idEquipoVisitante) {
      errores.idEquipoVisitante = 'Los equipos deben ser diferentes.';
    }

    const estadisticas = {};

    for (const campo of camposEstadisticas) {
      const valor = body[campo];
      if (valor === undefined) continue;

      if (!Number.isSafeInteger(valor) || valor < 0) {
        errores[campo] = `${campo} debe ser un entero no negativo.`;
      } else {
        estadisticas[campo] = valor;
      }
    }

    if (typeof incidencias !== 'string') {
      errores.incidencias = 'Las incidencias deben ser texto.';
    }

    const cambiosValidos = validarCambios(cambios, errores);

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({ error: 'Revisa los datos del partido.', errores });
    }
    // [IA] fin

    const [equipoLocal, equipoVisitante] = await Promise.all([
      Equipo.findByPk(idEquipoLocal),
      Equipo.findByPk(idEquipoVisitante),
    ]);

    // [IA] inicio · ia/2026-12-17_hectorcelis_validacion-acta.md
    if (!equipoLocal) errores.idEquipoLocal = 'El equipo local no existe.';
    if (!equipoVisitante) errores.idEquipoVisitante = 'El equipo visitante no existe.';

    if (!equipoLocal || !equipoVisitante) {
      return res.status(422).json({ error: 'Revisa los equipos del partido.', errores });
    }
    // [IA] fin

    const partido = await Partido.create({
      fecha,
      idEquipoLocal,
      idEquipoVisitante,
      idArbitro,
      ...estadisticas,
      // [IA] inicio · ia/2026-12-17_hectorcelis_validacion-acta.md
      cambios: cambiosValidos,
      incidencias: incidencias.trim() || 'Sin incidencias',
      // [IA] fin
    });

    return res.status(201).json({ data: partido });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
```

## Qué se incorporó al proyecto

El código adjunto propone los siguientes cambios sobre el controlador de la consulta. La incorporación al repositorio corresponde al integrante.

| Líneas | Modificación y motivo |
|---|---|
| 26–30 | El identificador de la URL debe contener solo dígitos y representar un entero positivo seguro. Antes, `Number('1e0')` permitía consultar el partido 1. |
| 51–96 | Se comprueba la fecha completa, incluso en años bisiestos. El control de cambios admite un par de nombres por equipo o ambos nombres vacíos. |
| 118–158 | Se reúnen los mensajes de validación en `errores` para que el formulario pueda indicar qué campos corregir. Se conservan los ceros predeterminados del modelo cuando se omiten las estadísticas. |
| 165–172 | Se informa por separado si falta el equipo local, el visitante o ambos. |
| 180–183 | Se guardan los cambios validados y las incidencias. Si el texto queda vacío, se usa `Sin incidencias`. |

### Procedencia y alcance

Esta revisión parte del controlador incluido en el mensaje. Retoma la validación de enteros seguros, cambios e incidencias tratada en la consulta anterior del 17 de diciembre sobre `crearPartido` (registro previo `2026-12-17_hectorcelis_crear-partido.md`). El registro anterior es un extracto. Esta transcripción corresponde a la nueva consulta y conserva su contenido completo.

Se mantiene el contrato del controlador enviado. El cuerpo recibe `fecha`, `idEquipoLocal`, `idEquipoVisitante` y estadísticas con nombres como `golesLocal`. El árbitro se toma de `req.usuario.id`. La adaptación del formulario y la conexión de la ruta protegida quedan fuera de este cambio.

## Verificación

ChatGPT ejecutó `node --check` sobre el controlador y realizó 24 peticiones HTTP con una aplicación Express temporal, un middleware de autenticación JWT y una base SQLite en memoria. Se usaron los modelos del proyecto y datos de prueba. No se ejecutaron pruebas en el Codespace del integrante.

| Peticiones | Caso | Resultado |
|---:|---|---|
| 2 | POST sin token y con token inválido | 401 |
| 3 | POST con fecha inexistente, 29 de febrero en año no bisiesto y hora inválida | 422 con error en `fecha` |
| 4 | POST con equipos iguales, ID no positivos, equipos inexistentes e ID fuera del rango seguro | 422 con los campos de equipo afectados |
| 2 | POST con números negativos, fracciones o texto en las estadísticas, y con un entero fuera del rango seguro | 422 con errores por estadística |
| 4 | POST con incidencias numéricas, cambios como arreglo, cambios nulos o pares de nombres inválidos | 422 con los campos afectados |
| 3 | POST con datos mínimos, acta con cambios e incidencias e intento de sustituir el árbitro, y fecha bisiesta válida con zona horaria | 201 |
| 2 | GET del partido creado y del listado | 200 |
| 3 | GET con ID en notación exponencial, hexadecimal o fuera del rango seguro | 400 |
| 1 | GET de un partido inexistente | 404 |

La consulta individual devolvió los nombres del cambio, las incidencias, el marcador y el árbitro del token sin exponer el hash. Se verificó que solo se guardaran los tres partidos válidos.
