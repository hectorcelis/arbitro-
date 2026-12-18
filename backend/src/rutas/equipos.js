// [IA] inicio · ia/2026-12-18_daniev29_equipos-api.md
import { Router } from 'express';
import {
  listarEquipos,
  obtenerEquipo,
  listarPartidosDeEquipo,
  crearEquipo,
  actualizarEquipo,
  eliminarEquipo,
} from '../controladores/equipos.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/soloAdmin.js';

const rutasEquipos = Router();

rutasEquipos.get('/', listarEquipos);

rutasEquipos.get('/:id/partidos', listarPartidosDeEquipo);

rutasEquipos.get('/:id', obtenerEquipo);

rutasEquipos.post('/', autenticar, soloAdmin, crearEquipo);

rutasEquipos.patch('/:id', autenticar, soloAdmin, actualizarEquipo);

rutasEquipos.delete('/:id', autenticar, soloAdmin, eliminarEquipo);

export { rutasEquipos };
// [IA] fin