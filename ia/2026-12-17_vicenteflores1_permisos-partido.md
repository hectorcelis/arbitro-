# Corrección de permisos del autor y del administrador de un partido

- **Fecha:** 2026-12-17
- **Integrante:** Vicente Flores (@VicenteFlores1)
- **Herramienta y modelo:** ChatGPT (GPT-6)
- **Archivos afectados:** `backend/src/middlewares/soloAutorOAdmin.js`, dentro de `soloAutorOAdmin`, entre la comprobación de partido inexistente y el `catch`. Líneas 19–30 si la marca de inicio se coloca inmediatamente después de la línea 18 de la versión revisada.

## Objetivo

Comprobar que el árbitro autor o un administrador puedan continuar con la petición, que otro árbitro reciba un 403 y que el controlador pueda reutilizar el partido consultado.

## Conversación (texto completo, sin editar)

### Prompt 1

````text
const esAutor = partido.idArbitro !== req.usuario.id;
    const esAdmin = req.usuario.rol === 'arbitro';

    if (!esAutor || !esAdmin) {
      return res.status(401).json({
        error: 'Acceso denegado'
      });
    }

    next();
revisa esta parte de codigo si es que tiene algun error o le falta algo, y me entragas el codigo bueno que funcione y me explicas lo erros y lo que le falta
````

### Respuesta 1

```js
const esAutor = partido.idArbitro === req.usuario.id;
const esAdmin = req.usuario.rol === 'admin';

if (!esAutor && !esAdmin) {
  return res.status(403).json({
    error: 'Acceso denegado'
  });
}

req.partido = partido;
next();
```

### Errores encontrados

1. **Operador de comparación incorrecto.** Utilizaste `!==` en lugar de `===`. Debes comprobar que el ID del árbitro coincida con el ID del usuario autenticado.

2. **Rol incorrecto.** Utilizaste `'arbitro'` en lugar de `'admin'`. Debes verificar si el usuario tiene permisos de administrador.

3. **Operador lógico incorrecto.** Utilizaste `||` en lugar de `&&`. Se debe denegar el acceso únicamente cuando el usuario no sea el autor y tampoco sea administrador.

4. **Código HTTP incorrecto.** Utilizaste `401` en lugar de `403`. El código `403` corresponde a un usuario autenticado que no tiene permisos suficientes.

### Elemento faltante

- **`req.partido = partido;`** permite guardar el partido encontrado en la petición para que el siguiente controlador pueda utilizarlo sin realizar otra consulta a la base de datos.

La llamada `next()` estaba correctamente utilizada.

## Qué se incorporó al proyecto

El bloque preparado para incorporar compara el ID del árbitro con el del usuario autenticado y comprueba el rol administrativo. Si ambos permisos fallan, devuelve 403. En caso de autorización, asigna el partido a `req.partido` y llama a `next()` una vez. El bloque presupone que `autenticar` ya cargó `req.usuario` y que el partido existe.

Este registro cubre la consulta de corrección del bloque de permisos. La validación del ID y la búsqueda del partido se trabajaron en pasos anteriores.

## Verificación

ChatGPT ejecutó el fragmento de la respuesta en Node.js 24.24.0 con objetos simulados para la petición, la respuesta y el partido. El partido tenía `idArbitro = 1`.

| Usuario simulado | Resultado observado |
|---|---|
| Árbitro con ID 1 | Se asignó el partido y se llamó una vez a `next()`. |
| Árbitro con ID 2 | Se devolvió 403 con el mensaje «Acceso denegado». No se asignó el partido ni se llamó a `next()`. |
| Administrador con ID 2 | Se asignó el partido y se llamó una vez a `next()`. |
| Administrador con ID 1 | Se asignó el partido y se llamó una vez a `next()`. |

Los cuatro casos pasaron. Queda pendiente probar el middleware completo en las rutas PATCH y DELETE del proyecto.
