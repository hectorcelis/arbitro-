import { Equipo } from '../modelos/index.js';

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