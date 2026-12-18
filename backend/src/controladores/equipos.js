import { Equipo, Partido } from '../modelos/index.js';
import { Op } from 'sequelize';

export async function listarEquipos(req, res, next) {
  try {
    const equipos = await Equipo.findAll({
      order: [['nombre', 'ASC']],
    });

    return res.status(200).json({ data: equipos });
  } catch (error) {
    next(error);
  }
}
export async function obtenerEquipo(req, res, next) {
  try {
    const rawId = req.params.id;
    const id = Number(rawId);

    if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de equipo inválido' });
    }

    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    return res.status(200).json({ data: equipo });
  } catch (error) {
    next(error);
  }
}
// [IA] inicio · ia/2026-12-17_vicenteflores1_crear-equipo.md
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
// [IA] fin
export async function actualizarEquipo(req, res, next) {
  try {
    const rawId = req.params.id;
    const id = Number(rawId);
    const datos = req.body ?? {};
    const nombre = typeof datos.nombre === 'string' ? datos.nombre.trim() : '';

    if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de equipo inválido' });
    }

    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const errores = Object.create(null);
    const camposPermitidos = ['nombre'];

    for (const campo of Object.keys(datos)) {
      if (!camposPermitidos.includes(campo)) {
        errores[campo] = 'Campo no permitido';
      }
    }

    if (!nombre) {
      errores.nombre = 'El nombre del equipo es obligatorio';
    }

    if (Object.keys(errores).length > 0) {
      return res.status(422).json({
        error: 'Revisa los datos del equipo.',
        errores,
      });
    }

    const existente = await Equipo.findOne({ where: { nombre } });

    if (existente && existente.id !== id) {
      return res.status(409).json({
        error: 'Ya existe un equipo con ese nombre',
      });
    }

    await equipo.update({ nombre });

    return res.status(200).json({ data: equipo });
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        error: 'Ya existe un equipo con ese nombre',
      });
    }

    next(error);
  }
}
export async function eliminarEquipo(req, res, next) {
  try {
    const rawId = req.params.id;
    const id = Number(rawId);

    if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de equipo inválido' });
    }

    const equipo = await Equipo.findByPk(id);

    if (!equipo) {
      return res.status(404).json({ error: 'Equipo no encontrado' });
    }

    const partidoAsociado = await Partido.findOne({
      where: {
        [Op.or]: [
          { idEquipoLocal: id },
          { idEquipoVisitante: id },
        ],
      },
    });

    if (partidoAsociado) {
      return res.status(409).json({
        error: 'No se puede eliminar un equipo con partidos asociados',
      });
    }

    await equipo.destroy();

    return res.status(204).end();
  } catch (error) {
    next(error);
  }
}