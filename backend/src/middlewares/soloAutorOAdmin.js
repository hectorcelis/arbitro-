import { Partido } from '../modelos/index.js';

export async function soloAutorOAdmin(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        error: 'ID de partido inválido'
      });
    }

    const partido = await Partido.findByPk(id);

    if (!partido) {
      return res.status(404).json({
        error: 'Partido no encontrado'
      });
    }

    // [IA] inicio · ia/2026-12-17_vicenteflores1_permisos-partido.md
    const esAutor = partido.idArbitro === req.usuario.id;
    const esAdmin = req.usuario.rol === 'admin';

    if (!esAutor && !esAdmin) {
      return res.status(403).json({
        error: 'Acceso denegado'
      });
    }

    req.partido = partido;
    next();
    // [IA] fin

  } catch (error) {
    next(error);
  }
}