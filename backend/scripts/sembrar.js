import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import bcrypt from 'bcryptjs';
import { db } from '../src/db.js';
import { Usuario } from '../src/modelos/index.js';


const carpetaMocks = resolve(import.meta.dirname, '..', '..', 'public', 'mocks');

async function leerJSON(nombre) {
  const ruta = resolve(carpetaMocks, `${nombre}.json`);
  const texto = await readFile(ruta, 'utf8');
  return JSON.parse(texto);
}

const usuarios = await leerJSON('usuarios');
const equipos = await leerJSON('equipos');
const partidos = await leerJSON('partidos');

console.log('Usuarios:', usuarios.length);
console.log('Equipos:', equipos.length);
console.log('Partidos:', partidos.length);
try {
  await db.sync();

  for (const usuario of usuarios) {
    const hash = await bcrypt.hash(usuario.contrasena, 10);

    const [arbitro, creado] = await Usuario.findOrCreate({
      where: { correo: usuario.correo },
      defaults: {
        id: usuario.id,
        nombre: usuario.nombre,
        hash,
        rol: 'arbitro',
      },
    });

    console.log(creado ? 'Árbitro creado:' : 'Árbitro ya registrado:', arbitro.nombre);
  }
} finally {
  await db.close();
}