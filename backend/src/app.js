// [IA] inicio · ia/2026-12-07_hectorcelis_configuracion-express.md
import { rutasPartidos } from './rutas/partidos.js';
import { rutasEquipos } from './rutas/equipos.js';
import express from 'express';
import cors from 'cors';
import { origen } from './config.js';
import { rutasAuth, rutasCompatibilidad } from './rutas/auth.js';

export const app = express();

app.use(cors({ origin: origen }));
app.use(express.json());
app.use('/api/auth', rutasAuth);
app.use('/api/partidos', rutasPartidos);
app.use('/api/equipos', rutasEquipos);
app.use('/api', rutasCompatibilidad);
app.get('/api/salud', (req, res) => {
    res.status(200).json({ data: { mensaje: 'Servidor funcionando correctamente' } });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'JSON inválido' });
    }

    console.error(err.name);
    res.status(500).json({ error: 'Error interno del servidor' });
});
// [IA] fin