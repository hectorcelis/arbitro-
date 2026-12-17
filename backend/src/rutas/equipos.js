import { Router } from 'express';
import * as equipos from '../controladores/equipos.js';

export const rutasEquipos = Router();

rutasEquipos.get('/', equipos.listarEquipos);
rutasEquipos.get('/', equipos.listarEquipos);
rutasEquipos.get('/:id', equipos.obtenerEquipo);