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