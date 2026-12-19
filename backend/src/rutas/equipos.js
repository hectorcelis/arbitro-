import { Router } from 'express';
import * as equipos from '../controladores/equipos.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAdmin } from '../middlewares/soloAdmin.js';

export const rutasEquipos = Router();

rutasEquipos.get('/', equipos.listarEquipos);
rutasEquipos.get('/:id/partidos', equipos.listarPartidosDeEquipo);
rutasEquipos.get('/:id', equipos.obtenerEquipo);
rutasEquipos.post('/', autenticar, soloAdmin, equipos.crearEquipo);
rutasEquipos.patch('/:id', autenticar, soloAdmin, equipos.actualizarEquipo);
rutasEquipos.delete('/:id', autenticar, soloAdmin, equipos.eliminarEquipo);