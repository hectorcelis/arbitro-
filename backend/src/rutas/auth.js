import { cerrarSesion, registrar } from '../controladores/auth.js';
// [IA] inicio · ia/2026-12-11_hectorcelis_login.md
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario } from '../modelos/index.js';
import { secreto, expiracion } from '../config.js';
export const rutasAuth = Router();

rutasAuth.post('/login', async (req, res) => {
  const { correo, contrasena } = req.body ?? {};

  if (typeof correo !== 'string' || !correo.trim() ||
      typeof contrasena !== 'string' || !contrasena) {
    return res.status(422).json({
      error: 'Ingresa tu correo y contraseña.',
    });
  }

  const usuario = await Usuario.scope('conPassword').findOne({
    where: { correo: correo.trim() },
  });

  if (!usuario || !(await bcrypt.compare(contrasena, usuario.hash))) {
    return res.status(401).json({
      error: 'Correo o contraseña incorrectos.',
    });
  }

  const token = jwt.sign(
    { id: usuario.id, rol: usuario.rol },
    secreto,
    { expiresIn: expiracion }
  );

  return res.status(200).json({
    data: {
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
      },
    },
  });
});
// [IA] fin

async function autenticar(req, res, next) {
  const [tipo, token, extra] = (req.headers.authorization ?? '').split(' ');

  if (tipo !== 'Bearer' || !token || extra !== undefined) {
    return res.status(401).json({ error: 'Token no proporcionado o con formato inválido' });
  }

  let datos;

  try {
    datos = jwt.verify(token, secreto);
  } catch {
    return res.status(401).json({ error: 'Token inválido o vencido' });
  }

  try {
    const usuario = await Usuario.findByPk(datos.id);

    if (!usuario) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    req.usuario = usuario;
    next();
  } catch (error) {
    next(error);
  }
}

rutasAuth.get('/yo', autenticar, (req, res) => {
  const { id, nombre, correo, rol } = req.usuario;

  res.status(200).json({ data: { id, nombre, correo, rol } });
});

rutasAuth.post('/logout', cerrarSesion);
rutasAuth.post('/registro', registrar);