# Inicio de sesión con JWT

Integrante: @hectorcelis

Herramienta: ChatGPT

## Consulta sobre la conexión del login

```
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Usuario } from '../modelos/index.js';
import { secreto, expiracion } from '../config.js';
import { rutasAuth } from './rutas/auth.js';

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
}); que me falta copiar?
```

## Respuesta

Te sobra **una línea** en `backend/src/rutas/auth.js`. El login ya está completo.

**1. En `auth.js`, borra esta línea:**

```js
import { rutasAuth } from './rutas/auth.js';
```

En ese archivo ya creas `rutasAuth` con `export const rutasAuth = Router();`. Si también lo importas, el nombre queda declarado dos veces.

**2. Abre `backend/src/app.js`.** Ahí sí va el import. La parte de arriba debe quedar así:

```js
import express from 'express';
import cors from 'cors';
import { origen } from './config.js';
import { rutasAuth } from './rutas/auth.js';

export const app = express();

app.use(cors({ origin: origen }));
app.use(express.json());
app.use('/api/auth', rutasAuth);
```

Si ya tienes las demás líneas, agrega solo las dos que mencionan `rutasAuth`. Debajo sigue tu código de `/api/salud`, el 404 y el manejo de errores.

Guarda ambos archivos con `Ctrl + S`. Con eso queda conectada **`POST /api/auth/login`**.

## Solicitud de aplicación

> agrega todo lo que falta

## Código de la ruta aplicado

```js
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
```
