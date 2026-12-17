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