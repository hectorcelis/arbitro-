import jwt from 'jsonwebtoken';
import { Usuario } from '../modelos/index.js';
import { secreto } from '../config.js';

export async function autenticar(req, res, next) {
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
