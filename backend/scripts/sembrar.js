import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import bcrypt from 'bcryptjs';
import { db } from '../src/db.js';
import { Usuario, Equipo, Partido } from '../src/modelos/index.js';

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
  const claveAdmin = process.env.ADMIN_PRUEBA_CLAVE;

  if (!claveAdmin) {
    throw new Error('Falta ADMIN_PRUEBA_CLAVE en backend/.env');
  }

  await db.sync({ force: true });

  // 1. Guardar los árbitros del JSON.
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

    console.log(
      creado ? 'Árbitro creado:' : 'Árbitro ya registrado:',
      arbitro.nombre
    );
  }

  // 2. Guardar los equipos con sus IDs originales.
  const equipoIdPorNombre = new Map();

  for (const equipo of equipos) {
    const [equipoGuardado] = await Equipo.findOrCreate({
      where: { id: equipo.id },
      defaults: { nombre: equipo.nombre },
    });

    equipoIdPorNombre.set(equipoGuardado.nombre, equipoGuardado.id);
  }

  console.log('Equipos guardados en SQLite:', await Equipo.count());

  // 3. Guardar los partidos con sus equipos y su árbitro.
  for (const partido of partidos) {
    const idEquipoLocal = equipoIdPorNombre.get(partido.equipoLocal);
    const idEquipoVisitante = equipoIdPorNombre.get(partido.equipoVisitante);

    if (idEquipoLocal === undefined || idEquipoVisitante === undefined) {
      throw new Error(
        `Revisa los equipos del partido ${partido.id}: ` +
        `${partido.equipoLocal} vs. ${partido.equipoVisitante}`
      );
    }

    await Partido.findOrCreate({
      where: { id: partido.id },
      defaults: {
        fecha: partido.fecha,
        idEquipoLocal,
        idEquipoVisitante,
        idArbitro: partido.idArbitro,
        golesLocal: partido.goles.local,
        golesVisitante: partido.goles.visitante,
        amarillasLocal: partido.tarjetasAmarillas.local,
        amarillasVisitante: partido.tarjetasAmarillas.visitante,
        rojasLocal: partido.tarjetasRojas.local,
        rojasVisitante: partido.tarjetasRojas.visitante,
        cambios: partido.cambios,
        incidencias: partido.incidencias,
      },
    });
  }

  console.log('Partidos guardados en SQLite:', await Partido.count());

  // 4. Crear el administrador con la clave de backend/.env.
  const [admin, adminCreado] = await Usuario.findOrCreate({
    where: { correo: 'admin@actas.test' },
    defaults: {
      nombre: 'Administrador de prueba',
      hash: await bcrypt.hash(claveAdmin, 10),
      rol: 'admin',
    },
  });

  if (admin.rol !== 'admin') {
    throw new Error('El correo admin@actas.test ya está registrado con otro rol');
  }

  console.log(
    adminCreado ? 'Administrador creado:' : 'Administrador ya registrado:',
    admin.correo
  );
} finally {
  await db.close();
}