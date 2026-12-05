// [IA] inicio · ia/2026-11-30_hectorcelis_revision-e2.md (cambios señalados en el diff del registro)
import { readFile } from 'node:fs/promises';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  appType: 'mpa',
  plugins: [tailwindcss(), {
    name: 'pagina-no-encontrada',
    configureServer(server) {
      return () => server.middlewares.use(sinRuta('404.html', server));
    },
    configurePreviewServer(server) {
      return () => server.middlewares.use(sinRuta('dist/404.html'));
    }
  }],
  server: {
    port: 5173,
    strictPort: true
  },
  publicDir: 'public',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        login: resolve(import.meta.dirname, 'login.html'),
        registro: resolve(import.meta.dirname, 'registro.html'),
        dashboard: resolve(import.meta.dirname, 'dashboard.html'),
        partido: resolve(import.meta.dirname, 'partido.html'),
        partidos: resolve(import.meta.dirname, 'partidos.html'),
        historial: resolve(import.meta.dirname, 'historial.html'),
        perfil: resolve(import.meta.dirname, 'perfil.html'),
        detalle: resolve(import.meta.dirname, 'detalle.html'),
        error404: resolve(import.meta.dirname, '404.html')
      }
    }
  }
});
function sinRuta(archivo, server) {
  return async (req, res, next) => {
    if (req.method !== 'GET' || !req.headers.accept?.includes('text/html')) return next();
    const ruta = (req.url || '/').split('?')[0];
const paginas = [
  '/', '/index.html', '/login.html', '/registro.html',
  '/dashboard.html', '/partido.html', '/partidos.html',
  '/historial.html', '/perfil.html', '/detalle.html'
];
if (paginas.includes(ruta)) return next();
    try {
      let html = await readFile(resolve(import.meta.dirname, archivo), 'utf8');
      if (server) html = await server.transformIndexHtml('/404.html', html);
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    } catch (error) {
      next(error);
    }
  };
}
// [IA] fin
