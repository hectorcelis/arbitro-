import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario } from '../modelos/index.js';
import { secreto, expiracion } from '../config.js';
export function cerrarSesion(req, res) {
  res.status(204).end();
}
export async function registrar(req, res) {
  const datos = req.body ?? {};

  const nombre = typeof datos.nombre === 'string' ? datos.nombre.trim() : '';
  const correo = typeof datos.correo === 'string' ? datos.correo.trim().toLowerCase() : '';
  const contrasena = typeof datos.contrasena === 'string' ? datos.contrasena : '';

  const errores = {};
  // [IA] inicio · ia/2026-12-16_vicenteflores1_validacion-registro.md
if (nombre.length < 2 || nombre.length > 60) {
  errores.nombre = 'El nombre debe tener entre 2 y 60 caracteres.';
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
  errores.correo = 'Ingresa un correo válido.';
}

if (contrasena.length < 6) {
  errores.contrasena = 'La contraseña debe tener al menos 6 caracteres.';
}

if (Object.keys(errores).length > 0) {
  return res.status(422).json({
    error: 'Revisa los datos del formulario.',
    errores,
  });
}
// [IA] fin
const existente = await Usuario.findOne({ where: { correo } });

  if (existente) {
    return res.status(409).json({
      error: 'El correo ya está registrado.',
      errores: {
        correo: 'Utiliza otro correo electrónico.',
      },
    });
  }
  const hash = await bcrypt.hash(contrasena, 10);
  const usuario = await Usuario.create({
    nombre,
    correo,
    hash,
    rol: 'arbitro',
  });
  // [IA] inicio · ia/2026-12-17_vicenteflores1_generacion-jwt-complemento.md
const token = jwt.sign(
  { id: usuario.id, rol: usuario.rol },
  secreto,
  { expiresIn: expiracion }
);
// [IA] fin
return res.status(201).json({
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
}
export async function iniciarSesion(req, res) {
  const { correo, contrasena } = req.body ?? {};

  const errores = {};
  if (typeof correo !== 'string' || !correo.trim()) {
    errores.correo = 'Ingresa tu correo.';
  }
  if (typeof contrasena !== 'string' || !contrasena) {
    errores.contrasena = 'Ingresa tu contraseña.';
  }
  if (Object.keys(errores).length > 0) {
    return res.status(422).json({ error: 'Ingresa tu correo y contraseña.', errores });
  }

  const usuario = await Usuario.scope('conPassword').findOne({
    where: { correo: correo.trim().toLowerCase() },
  });

  if (!usuario || !(await bcrypt.compare(contrasena, usuario.hash))) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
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
}

export function obtenerUsuarioActual(req, res) {
  const { id, nombre, correo, rol } = req.usuario;
  res.status(200).json({ data: { id, nombre, correo, rol } });
}