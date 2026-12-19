# Configuración de Express y corrección de errores de sintaxis

- **Fecha:** 2026-12-07
- **Integrante:** Héctor Celis (@hectorcelis)
- **Herramienta y modelo:** ChatGPT, Codex (GPT-6)
- **Archivo afectado:** backend/src/app.js, líneas 1–29 de la versión propuesta

## Objetivo

Revisar mi primera configuración de Express, comprender los errores de sintaxis y comprobar las respuestas de la API para la E3.

## Conversación (texto completo, sin editar)

### Prompt 1

```js
import express from 'express';
import cors from 'cors';
import { origen } from './config.js';

export const app = express();

app.use(cors({ origin: origen ));
app.use(express.json());

app.get('/api/salud', (req, res) > {
  res.status(200).json({ mensaje: 'Servidor funcionando correctamente' });
});

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ mensaje: 'JSON inválido' });
  }

  console.error(err);
  res.status(500).json({ mensaje: 'Error interno del servidor' });
}; revisa este codigo si hay errores corrigelos y ya sabes dejalo del formato para ponerlo en el registro de ia y explica que esta mal
```

### Respuesta 1

Voy a corregir `app.js`, probar las respuestas HTTP y dejarte el registro de IA con tu consulta exacta y el código marcado.

Encontré **cuatro errores de sintaxis** que impedían que Express arrancara. El orden de las rutas y los manejadores de errores estaba bien.

1. En CORS faltaba cerrar el objeto con `}` antes de los dos paréntesis.
2. En `app.get` escribiste `>` en lugar de `=>`, que es la flecha que inicia la función.
3. En el 404 faltaba la comilla de cierre después de `Ruta no encontrada`.
4. Al final escribiste `};`. La llave cierra la función y falta el paréntesis que cierra `app.use(`. Por eso termina en `});`.

### Código corregido para `backend/src/app.js`

```js
// [IA] inicio · ia/2026-12-07_hectorcelis_configuracion-express.md
import express from 'express';
import cors from 'cors';
import { origen } from './config.js';

export const app = express();

app.use(cors({ origin: origen }));
app.use(express.json());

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
```

Además, adapté las respuestas al formato de la E3. Los resultados van en `data` y los errores en `error`. La línea con `res.headersSent` evita intentar enviar una segunda respuesta si Express ya empezó a responder. Dejé `err.name` para registrar solo el tipo de error en la terminal.

Probé el archivo con Express 5 y un origen local de prueba. Respondió **200** en `/api/salud`, **404** en una ruta inexistente, **400** con JSON mal escrito y **500** ante un fallo provocado. Después volvió a responder **200**.

## Qué se incorporó al proyecto

La propuesta conserva los imports, la instancia de Express, CORS, el lector de JSON y el orden de los manejadores del código original. Corrige los cuatro errores de sintaxis, ajusta las respuestas y agrega el control de cabeceras enviadas.

**Antes de subir este registro:** especifica qué cambios incorporaste, adaptaste o descartaste en tu rama.

## Verificación

Pruebas de ChatGPT en un entorno aislado con Express 5 y un config.js de prueba que exporta http://localhost:5173 como origen. Se verificaron cuerpo JSON, estado HTTP y cabecera de CORS. Para provocar el 500 se simuló un fallo al responder una sola vez. La siguiente petición funcionó.

**Prueba personal pendiente:** anota qué ejecutaste en Codespaces, qué resultado obtuviste y por qué los manejadores 404 y de errores se declaran al final.
