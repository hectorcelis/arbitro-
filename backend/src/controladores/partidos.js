import { Op, col, literal, where } from 'sequelize';
import { Partido, Equipo, Usuario } from '../modelos/index.js';

const INCLUIR_RELACIONES = [
  { model: Usuario, as: 'arbitro', attributes: ['id', 'nombre'] },
  { model: Equipo, as: 'equipoLocal', attributes: ['id', 'nombre'] },
  { model: Equipo, as: 'equipoVisitante', attributes: ['id', 'nombre'] },
];


const ORDENES = {
  recientes: [['fecha', 'DESC'], ['id', 'DESC']],
  antiguos: [['fecha', 'ASC'], ['id', 'ASC']],
  goles: [[literal('"Partido"."golesLocal" + "Partido"."golesVisitante"'), 'DESC'], ['fecha', 'DESC'], ['id', 'DESC']],
};

const FILTROS = {
  todos: null,
  rojas: { [Op.or]: [{ rojasLocal: { [Op.gt]: 0 } }, { rojasVisitante: { [Op.gt]: 0 } }] },
  empate: where(col('Partido.golesLocal'), Op.eq, col('Partido.golesVisitante')),
};


function leerEntero(valor, porDefecto, maximo) {
  if (valor === undefined || valor === '') return porDefecto;
  if (typeof valor !== 'string' || !/^\d+$/.test(valor)) return null;
  const numero = Number(valor);
  return numero >= 1 && numero <= maximo ? numero : null;
}

export async function listarPartidos(req, res, next) {
  try {
    const { busqueda = '', equipo, filtro = 'todos', orden = 'recientes' } = req.query;
    const errores = {};

    const pagina = leerEntero(req.query.pagina, 1, 1000000);
    const limite = leerEntero(req.query.limite, 20, 100);
    const idEquipo = equipo === undefined ? undefined : leerEntero(equipo, undefined, Number.MAX_SAFE_INTEGER);

    if (pagina === null) errores.pagina = 'La página debe ser un entero mayor o igual a 1.';
    if (limite === null) errores.limite = 'El límite debe ser un entero entre 1 y 100.';
    if (idEquipo === null) errores.equipo = 'El equipo debe ser un id entero positivo.';
    if (typeof busqueda !== 'string') errores.busqueda = 'La búsqueda debe ser texto.';
    if (typeof filtro !== 'string' || !Object.hasOwn(FILTROS, filtro)) errores.filtro = 'Filtro inválido. Usa: todos, rojas o empate.';
    if (typeof orden !== 'string' || !Object.hasOwn(ORDENES, orden)) errores.orden = 'Orden inválido. Usa: recientes, antiguos o goles.';

    if (Object.keys(errores).length > 0) {
      return res.status(400).json({ error: 'Revisa los parámetros de consulta.', errores });
    }

    const condiciones = [];
    if (busqueda.trim() !== '') {
      const texto = '%' + busqueda.trim() + '%';
      condiciones.push({
        [Op.or]: [
          { '$equipoLocal.nombre$': { [Op.like]: texto } },
          { '$equipoVisitante.nombre$': { [Op.like]: texto } },
        ],
      });
    }
    if (idEquipo !== undefined) {
      condiciones.push({ [Op.or]: [{ idEquipoLocal: idEquipo }, { idEquipoVisitante: idEquipo }] });
    }
    if (FILTROS[filtro]) {
      condiciones.push(FILTROS[filtro]);
    }

    const resultado = await Partido.findAndCountAll({
      where: { [Op.and]: condiciones },
      include: INCLUIR_RELACIONES,
      order: ORDENES[orden],
      limit: limite,
      offset: (pagina - 1) * limite,
    });

    return res.status(200).json({
      data: resultado.rows,
      meta: {
        pagina,
        limite,
        total: resultado.count,
        totalPaginas: Math.max(1, Math.ceil(resultado.count / limite)),
      },
    });
  } catch (error) {
    next(error);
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
const camposEditables = ['golesLocal', 'golesVisitante', 'incidencias'];

export async function actualizarPartido(req, res, next) {
  try {
    const partido = req.partido;
    const body = req.body ?? {};
    const errores = Object.create(null);
    const cambios = {};

    if (typeof body !== 'object' || Array.isArray(body)) {
      errores.body = 'Los datos deben ser un objeto.';
      return res.status(422).json({ error: 'Revisa los datos del partido.', errores });
    }

    for (const [campo, valor] of Object.entries(body)) {
      if (!camposEditables.includes(campo)) {
        errores[campo] = `El campo ${campo} no se puede modificar.`;
      } else if (campo === 'incidencias') {
        if (typeof valor !== 'string') {
          errores.incidencias = 'Las incidencias deben ser texto.';
        } else {
          cambios.incidencias = valor.trim() || 'Sin incidencias';
        }
      } else if (!Number.isSafeInteger(valor) || valor < 0) {
        errores[campo] = `${campo} debe ser un entero no negativo.`;
      } else {
        cambios[campo] = valor;
      }
    }

    if (!camposEditables.some((campo) => Object.hasOwn(body, campo))) {
      errores.body = 'Debes enviar al menos un campo editable.';
    }

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({ error: 'Revisa los datos del partido.', errores });
    }
    await partido.update(cambios);
    await partido.reload({ include: INCLUIR_RELACIONES });

    return res.status(200).json({ data: partido });
  } catch (error) {
    next(error);
  }
}
export async function eliminarPartido(req, res, next) {
  try {
    const partido = req.partido;
    await partido.destroy();
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}