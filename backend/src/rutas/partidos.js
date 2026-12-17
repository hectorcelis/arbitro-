import { Router } from 'express';
import * as partidos from '../controladores/partidos.js';

export const rutasPartidos = Router();

rutasPartidos.get('/', partidos.listarPartidos);
rutasPartidos.get('/:id', partidos.obtenerPartido);