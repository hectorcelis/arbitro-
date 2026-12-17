import { Router } from 'express';
import * as partidos from '../controladores/partidos.js';
import { autenticar } from '../middlewares/autenticar.js';
import { soloAutorOAdmin } from '../middlewares/soloAutorOAdmin.js';

export const rutasPartidos = Router();

rutasPartidos.get('/', partidos.listarPartidos);
rutasPartidos.get('/:id', partidos.obtenerPartido);
rutasPartidos.post('/', autenticar, partidos.crearPartido);
rutasPartidos.patch('/:id', autenticar, soloAutorOAdmin, partidos.actualizarPartido);
rutasPartidos.delete('/:id', autenticar, soloAutorOAdmin, partidos.eliminarPartido);