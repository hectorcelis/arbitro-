// [IA] inicio · ia/2026-12-18_daniev29_equipos-api.md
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
// [IA] fin
