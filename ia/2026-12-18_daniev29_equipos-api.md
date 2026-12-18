# API de equipos, ruta anidada y archivo de peticiones

Fecha: 2026-12-18
Integrante: Daniel Ayala (@daniev29)
Herramienta y modelo: claude
Archivos afectados: backend/src/controladores/equipos.js (líneas 1–última línea), backend/src/rutas/equipos.js (líneas 1–última línea), backend/src/app.js (líneas agregadas), backend/peticiones.http

## Objetivo
Implementar el CRUD de `/api/equipos` con validaciones, búsqueda, ordenamiento, paginación, la ruta anidada `GET /api/equipos/:id/partidos` y el archivo `backend/peticiones.http` para probar la API.

Promp 1:

este codigo segun la requerimientos de la entrega 3 esta correcto o tiene fallas y si las tiene puedes corregirlo y mejorarlo por favor

import { Op } from 'sequelize';
import { Equipo, Partido, Usuario } from '../modelos/index.js';

function soloDigitos(texto) {
  if (typeof texto !== 'string' || texto === '') {
    return false;
  }
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] < '0' || texto[i] > '9') {
      return false;
    }
  }
  return true;
}

function esIdValido(valor) {
  if (!soloDigitos(valor)) {
    return false;
  }
  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero > 0;
}

function leerPaginacion(query, errores) {
  let pagina = 1;
  let limite = 20;

  if (query.pagina !== undefined) {
    if (typeof query.pagina !== 'string') {
      errores.pagina = 'La página debe ser un entero mayor o igual a 1.';
    } else {
      const textoPagina = query.pagina.trim();
      if (textoPagina !== '') {
        const numPagina = Number(textoPagina);
        if (!soloDigitos(textoPagina) || !Number.isSafeInteger(numPagina) || numPagina < 1) {
          errores.pagina = 'La página debe ser un entero mayor o igual a 1.';
        } else {
          pagina = numPagina;
        }
      }
    }
  }

  if (query.limite !== undefined) {
    if (typeof query.limite !== 'string') {
      errores.limite = 'El límite debe ser un entero entre 1 y 100.';
    } else {
      const textoLimite = query.limite.trim();
      if (textoLimite !== '') {
        const numLimite = Number(textoLimite);
        if (!soloDigitos(textoLimite) || !Number.isSafeInteger(numLimite) || numLimite < 1 || numLimite > 100) {
          errores.limite = 'El límite debe ser un entero entre 1 y 100.';
        } else {
          limite = numLimite;
        }
      }
    }
  }

  return { pagina: pagina, limite: limite };
}

function validarNombre(body, errores) {
  if (typeof body.nombre !== 'string') {
    errores.nombre = 'El nombre del equipo debe ser texto.';
    return '';
  }

  const nombre = body.nombre.trim();
  if (nombre.length === 0) {
    errores.nombre = 'El nombre del equipo es obligatorio.';
  } else if (nombre.length < 2) {
    errores.nombre = 'El nombre del equipo debe tener al menos 2 caracteres.';
  } else if (nombre.length > 100) {
    errores.nombre = 'El nombre del equipo no puede superar los 100 caracteres.';
  }

  return nombre;
}

export async function listarEquipos(req, res, next) {
  try {
    const errores = {};
    const paginacion = leerPaginacion(req.query, errores);
    const pagina = paginacion.pagina;
    const limite = paginacion.limite;

    let orden = [['nombre', 'ASC']];
    if (req.query.orden !== undefined) {
      if (typeof req.query.orden !== 'string') {
        errores.orden = 'Orden inválido. Usa: nombre_asc, nombre_desc, antiguos o recientes.';
      } else {
        const textoOrden = req.query.orden.trim();
        if (textoOrden === 'nombre_asc') {
          orden = [['nombre', 'ASC']];
        } else if (textoOrden === 'nombre_desc') {
          orden = [['nombre', 'DESC']];
        } else if (textoOrden === 'antiguos') {
          orden = [['id', 'ASC']];
        } else if (textoOrden === 'recientes') {
          orden = [['id', 'DESC']];
        } else if (textoOrden !== '') {
          errores.orden = 'Orden inválido. Usa: nombre_asc, nombre_desc, antiguos o recientes.';
        }
      }
    }

    const where = {};
    if (req.query.busqueda !== undefined) {
      if (typeof req.query.busqueda !== 'string') {
        errores.busqueda = 'La búsqueda debe ser texto.';
      } else {
        const textoBusqueda = req.query.busqueda.trim();
        if (textoBusqueda !== '') {
          where.nombre = { [Op.like]: '%' + textoBusqueda + '%' };
        }
      }
    }

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({
        error: 'Revisa los parámetros de consulta.',
        errores: errores,
      });
    }

    const offset = (pagina - 1) * limite;
    const resultado = await Equipo.findAndCountAll({
      where: where,
      order: orden,
      limit: limite,
      offset: offset,
    });

    return res.status(200).json({
      data: resultado.rows,
      meta: {
        pagina: pagina,
        limite: limite,
        total: resultado.count,
        totalPaginas: Math.ceil(resultado.count / limite),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function obtenerEquipo(req, res, next) {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const id = Number(req.params.id);
    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    return res.status(200).json({ data: equipo });
  } catch (error) {
    next(error);
  }
}

export async function listarPartidosDeEquipo(req, res, next) {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const id = Number(req.params.id);
    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const errores = {};
    const paginacion = leerPaginacion(req.query, errores);
    const pagina = paginacion.pagina;
    const limite = paginacion.limite;

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({
        error: 'Revisa los parámetros de consulta.',
        errores: errores,
      });
    }

    const offset = (pagina - 1) * limite;
    const resultado = await Partido.findAndCountAll({
      where: {
        [Op.or]: [{ idEquipoLocal: id }, { idEquipoVisitante: id }],
      },
      include: [
        { model: Usuario, as: 'arbitro', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoLocal', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoVisitante', attributes: ['id', 'nombre'] },
      ],
      order: [['fecha', 'DESC']],
      limit: limite,
      offset: offset,
      distinct: true,
    });

    return res.status(200).json({
      data: resultado.rows,
      meta: {
        pagina: pagina,
        limite: limite,
        total: resultado.count,
        totalPaginas: Math.ceil(resultado.count / limite),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function crearEquipo(req, res, next) {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(422).json({
        error: 'Revisa los datos del equipo.',
        errores: { body: 'Los datos deben ser un objeto.' },
      });
    }

    const errores = {};
    const nombre = validarNombre(body, errores);

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({
        error: 'Revisa los datos del equipo.',
        errores: errores,
      });
    }

    const todos = await Equipo.findAll({ attributes: ['id', 'nombre'] });
    for (let i = 0; i < todos.length; i++) {
      if (todos[i].nombre.toLowerCase() === nombre.toLowerCase()) {
        return res.status(409).json({ error: 'Ya existe un equipo con ese nombre.' });
      }
    }

    const equipo = await Equipo.create({ nombre: nombre });
    return res.status(201).json({ data: equipo });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Ya existe un equipo con ese nombre.' });
    }
    next(error);
  }
}

export async function actualizarEquipo(req, res, next) {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const id = Number(req.params.id);
    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(422).json({
        error: 'Revisa los datos del equipo.',
        errores: { body: 'Los datos deben ser un objeto.' },
      });
    }

    const errores = {};
    const campos = Object.keys(body);
    for (let i = 0; i < campos.length; i++) {
      const campo = campos[i];
      if (campo !== 'nombre') {
        errores[campo] = 'El campo ' + campo + ' no se puede modificar.';
      }
    }

    let nombre = '';
    if (body.nombre === undefined) {
      errores.nombre = 'Debes enviar el campo nombre.';
    } else {
      nombre = validarNombre(body, errores);
    }

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({
        error: 'Revisa los datos del equipo.',
        errores: errores,
      });
    }

    const todos = await Equipo.findAll({ attributes: ['id', 'nombre'] });
    for (let i = 0; i < todos.length; i++) {
      if (todos[i].id !== id && todos[i].nombre.toLowerCase() === nombre.toLowerCase()) {
        return res.status(409).json({ error: 'Ya existe un equipo con ese nombre.' });
      }
    }

    await equipo.update({ nombre: nombre });
    return res.status(200).json({ data: equipo });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Ya existe un equipo con ese nombre.' });
    }
    next(error);
  }
}

export async function eliminarEquipo(req, res, next) {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const id = Number(req.params.id);
    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const partidosAsociados = await Partido.count({
      where: {
        [Op.or]: [{ idEquipoLocal: id }, { idEquipoVisitante: id }],
      },
    });

    if (partidosAsociados > 0) {
      return res.status(409).json({
        error: 'No se puede eliminar el equipo porque tiene partidos registrados.',
      });
    }

    await equipo.destroy();
    return res.status(204).end();
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        error: 'No se puede eliminar el equipo porque tiene partidos registrados.',
      });
    }
    next(error);
  }
}

Respuesta:

Tu código está bastante bien. Valida, usa los códigos correctos (400, 404, 409, 422), no concatena SQL, usa include en una sola consulta y deja que next(error) llegue al middleware de errores. Aun así, contra la Entrega 3 tiene estos puntos.

Fallas respecto a la rúbrica

Duplicados (B3): crearEquipo y actualizarEquipo hacen findAll de todos los equipos y los recorren en un ciclo. Es el patrón "ineficiente" de la rúbrica y se vuelve lento con muchos equipos. Basta una consulta con findOne.
Códigos de error en query params (sección 5.3): el PDF dice que los parámetros de consulta imposibles de interpretar dan 400, y el 422 queda para datos del body. Tú usas 422 en los listados. Cámbialo a 400, o deja 422 solo si tu tabla de la Entrega 2 ya lo documentaba así. Lo importante es que el README y el código coincidan.
Filtro (A4): la rúbrica pide búsqueda, al menos un filtro, orden y paginación. En equipos solo tienes búsqueda y orden. Agregué ?condicion=local|visitante en los partidos del equipo. Si tu controlador de partidos ya tiene un filtro (por ejemplo ?arbitro=), con ese basta.
Orden inestable: si ordenas solo por nombre o fecha, la paginación puede repetir o saltarse filas cuando hay empates. Agregué id como desempate.
Código repetido: la validación de pagina y limite estaba duplicada, y el armado de meta se repetía en dos lugares. Lo reduje con helpers y usé una regex en vez del ciclo soloDigitos.

Fuera de este archivo (revísalo)

Permisos (7.3): los equipos no tienen autor, así que crear, editar y eliminar deberían ser solo para administradores. En rutas/equipos.js pon autenticar y un middleware soloAdmin en el POST, PUT y DELETE. Esos endpoints deben responder 401 sin token y 403 sin rol.
JSON inválido → 400: el middleware de errores de app.js debe distinguir ese caso del 500:
js
export function manejarErrores(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El JSON enviado no es válido.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Ocurrió un error inesperado.' });
}

Código corregido

js
import { Op, fn, col, where as condicionSql } from 'sequelize';
import { Equipo, Partido, Usuario } from '../modelos/index.js';

const ORDENES = {
  nombre_asc: [['nombre', 'ASC'], ['id', 'ASC']],
  nombre_desc: [['nombre', 'DESC'], ['id', 'ASC']],
  antiguos: [['id', 'ASC']],
  recientes: [['id', 'DESC']],
};

const MSG_ORDEN = 'Orden inválido. Usa: nombre_asc, nombre_desc, antiguos o recientes.';

function esIdValido(valor) {
  if (typeof valor !== 'string' || !/^\d+$/.test(valor)) {
    return false;
  }
  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero > 0;
}

// Devuelve el número, el valor por defecto si no se envió, o null si es inválido.
function leerEntero(valor, porDefecto, maximo) {
  if (valor === undefined) {
    return porDefecto;
  }
  if (typeof valor !== 'string') {
    return null;
  }
  const texto = valor.trim();
  if (texto === '') {
    return porDefecto;
  }
  if (!/^\d+$/.test(texto)) {
    return null;
  }
  const numero = Number(texto);
  if (!Number.isSafeInteger(numero) || numero < 1 || numero > maximo) {
    return null;
  }
  return numero;
}

function leerPaginacion(query, errores) {
  const pagina = leerEntero(query.pagina, 1, 1000000);
  const limite = leerEntero(query.limite, 20, 100);

  if (pagina === null) {
    errores.pagina = 'La página debe ser un entero mayor o igual a 1.';
  }
  if (limite === null) {
    errores.limite = 'El límite debe ser un entero entre 1 y 100.';
  }

  return { pagina: pagina ?? 1, limite: limite ?? 20 };
}

function respuestaConsultaInvalida(res, errores) {
  return res.status(400).json({
    error: 'Revisa los parámetros de consulta.',
    errores: errores,
  });
}

function respuestaPaginada(res, resultado, pagina, limite) {
  return res.status(200).json({
    data: resultado.rows,
    meta: {
      pagina: pagina,
      limite: limite,
      total: resultado.count,
      totalPaginas: Math.ceil(resultado.count / limite),
    },
  });
}

function validarNombre(body, errores) {
  if (typeof body.nombre !== 'string') {
    errores.nombre = 'El nombre del equipo debe ser texto.';
    return '';
  }

  const nombre = body.nombre.trim();
  if (nombre.length === 0) {
    errores.nombre = 'El nombre del equipo es obligatorio.';
  } else if (nombre.length < 2) {
    errores.nombre = 'El nombre del equipo debe tener al menos 2 caracteres.';
  } else if (nombre.length > 100) {
    errores.nombre = 'El nombre del equipo no puede superar los 100 caracteres.';
  }

  return nombre;
}

// Una sola consulta (sin traer todos los equipos). excluirId sirve al editar.
async function existeNombre(nombre, excluirId) {
  const condiciones = [condicionSql(fn('lower', col('nombre')), nombre.toLowerCase())];
  if (excluirId !== undefined) {
    condiciones.push({ id: { [Op.ne]: excluirId } });
  }
  const encontrado = await Equipo.findOne({
    attributes: ['id'],
    where: { [Op.and]: condiciones },
  });
  return encontrado !== null;
}

function leerBody(req, res) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    res.status(422).json({
      error: 'Revisa los datos del equipo.',
      errores: { body: 'Los datos deben ser un objeto.' },
    });
    return null;
  }
  return body;
}

export async function listarEquipos(req, res, next) {
  try {
    const errores = {};
    const { pagina, limite } = leerPaginacion(req.query, errores);

    let orden = ORDENES.nombre_asc;
    if (req.query.orden !== undefined) {
      const textoOrden = typeof req.query.orden === 'string' ? req.query.orden.trim() : null;
      if (textoOrden === null || (textoOrden !== '' && !Object.hasOwn(ORDENES, textoOrden))) {
        errores.orden = MSG_ORDEN;
      } else if (textoOrden !== '') {
        orden = ORDENES[textoOrden];
      }
    }

    const filtro = {};
    if (req.query.busqueda !== undefined) {
      if (typeof req.query.busqueda !== 'string') {
        errores.busqueda = 'La búsqueda debe ser texto.';
      } else {
        const textoBusqueda = req.query.busqueda.trim();
        if (textoBusqueda !== '') {
          filtro.nombre = { [Op.like]: '%' + textoBusqueda + '%' };
        }
      }
    }

    if (Object.keys(errores).length > 0) {
      return respuestaConsultaInvalida(res, errores);
    }

    const resultado = await Equipo.findAndCountAll({
      where: filtro,
      order: orden,
      limit: limite,
      offset: (pagina - 1) * limite,
    });

    return respuestaPaginada(res, resultado, pagina, limite);
  } catch (error) {
    next(error);
  }
}

export async function obtenerEquipo(req, res, next) {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }

    const equipo = await Equipo.findByPk(Number(req.params.id));
    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    return res.status(200).json({ data: equipo });
  } catch (error) {
    next(error);
  }
}

// GET /api/equipos/:id/partidos?condicion=local|visitante&pagina=1&limite=20
export async function listarPartidosDeEquipo(req, res, next) {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const id = Number(req.params.id);

    const errores = {};
    const { pagina, limite } = leerPaginacion(req.query, errores);

    let filtro = { [Op.or]: [{ idEquipoLocal: id }, { idEquipoVisitante: id }] };
    if (req.query.condicion !== undefined) {
      const condicion = typeof req.query.condicion === 'string' ? req.query.condicion.trim() : null;
      if (condicion === 'local') {
        filtro = { idEquipoLocal: id };
      } else if (condicion === 'visitante') {
        filtro = { idEquipoVisitante: id };
      } else if (condicion !== '') {
        errores.condicion = 'Condición inválida. Usa: local o visitante.';
      }
    }

    if (Object.keys(errores).length > 0) {
      return respuestaConsultaInvalida(res, errores);
    }

    const equipo = await Equipo.findByPk(id);
    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const resultado = await Partido.findAndCountAll({
      where: filtro,
      include: [
        { model: Usuario, as: 'arbitro', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoLocal', attributes: ['id', 'nombre'] },
        { model: Equipo, as: 'equipoVisitante', attributes: ['id', 'nombre'] },
      ],
      order: [['fecha', 'DESC'], ['id', 'DESC']],
      limit: limite,
      offset: (pagina - 1) * limite,
      distinct: true,
    });

    return respuestaPaginada(res, resultado, pagina, limite);
  } catch (error) {
    next(error);
  }
}

export async function crearEquipo(req, res, next) {
  try {
    const body = leerBody(req, res);
    if (body === null) {
      return;
    }

    const errores = {};
    const nombre = validarNombre(body, errores);

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({
        error: 'Revisa los datos del equipo.',
        errores: errores,
      });
    }

    if (await existeNombre(nombre)) {
      return res.status(409).json({ error: 'Ya existe un equipo con ese nombre.' });
    }

    const equipo = await Equipo.create({ nombre: nombre });
    return res.status(201).json({ data: equipo });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Ya existe un equipo con ese nombre.' });
    }
    next(error);
  }
}

export async function actualizarEquipo(req, res, next) {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const id = Number(req.params.id);

    const equipo = await Equipo.findByPk(id);
    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const body = leerBody(req, res);
    if (body === null) {
      return;
    }

    const errores = {};
    for (const campo of Object.keys(body)) {
      if (campo !== 'nombre') {
        errores[campo] = 'El campo ' + campo + ' no se puede modificar.';
      }
    }

    let nombre = '';
    if (body.nombre === undefined) {
      errores.nombre = 'Debes enviar el campo nombre.';
    } else {
      nombre = validarNombre(body, errores);
    }

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({
        error: 'Revisa los datos del equipo.',
        errores: errores,
      });
    }

    if (await existeNombre(nombre, id)) {
      return res.status(409).json({ error: 'Ya existe un equipo con ese nombre.' });
    }

    await equipo.update({ nombre: nombre });
    return res.status(200).json({ data: equipo });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'Ya existe un equipo con ese nombre.' });
    }
    next(error);
  }
}

export async function eliminarEquipo(req, res, next) {
  try {
    if (!esIdValido(req.params.id)) {
      return res.status(400).json({ error: 'ID inválido' });
    }
    const id = Number(req.params.id);

    const equipo = await Equipo.findByPk(id);
    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const partidosAsociados = await Partido.count({
      where: { [Op.or]: [{ idEquipoLocal: id }, { idEquipoVisitante: id }] },
    });

    if (partidosAsociados > 0) {
      return res.status(409).json({
        error: 'No se puede eliminar el equipo porque tiene partidos registrados.',
      });
    }

    await equipo.destroy();
    return res.status(204).end();
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        error: 'No se puede eliminar el equipo porque tiene partidos registrados.',
      });
    }
    next(error);
  }
}

Qué cambió

Los duplicados se revisan con existeNombre(), una sola consulta con findOne, y al editar se excluye el propio id.
Los listados responden 400 ante parámetros inválidos, como pide la sección 5.3.
Hay un filtro nuevo, condicion, y el orden es estable.
leerEntero, respuestaPaginada y leerBody eliminan el código repetido.
En listarPartidosDeEquipo ahora se valida la query antes de tocar la base de datos.

Para el README y peticiones.http: documenta los códigos de cada endpoint. Para GET /api/equipos y GET /api/equipos/:id/partidos agrega 400, y para POST, PUT y DELETE agrega 401 y 403. Incluye casos de error como ?pagina=abc, ?condicion=xyz y un nombre duplicado.

Si me pasas también las rutas, el modelo Equipo y el controlador de partidos o usuarios, los reviso con el mismo criterio.