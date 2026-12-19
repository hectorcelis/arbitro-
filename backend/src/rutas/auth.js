import { Router } from 'express';
import { registrar, iniciarSesion, obtenerUsuarioActual, cerrarSesion } from '../controladores/auth.js';
import { autenticar } from '../middlewares/autenticar.js';

export const rutasAuth = Router();

rutasAuth.post('/registro', registrar);
rutasAuth.post('/login', iniciarSesion);
rutasAuth.get('/yo', autenticar, obtenerUsuarioActual);
rutasAuth.post('/logout', cerrarSesion);


export const rutasCompatibilidad = Router();

rutasCompatibilidad.post('/sesion', iniciarSesion);
rutasCompatibilidad.post('/usuarios', registrar);