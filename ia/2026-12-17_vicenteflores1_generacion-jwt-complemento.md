> Aclaración: El registro original se subió vacío por un error
> al preparar los archivos del commit 4dafb43. Este documento
> contiene el registro correspondiente a esa corrección.
# Corrección de la generación del token JWT

- **Fecha:** 2026-12-17
- **Integrante:** Vicente Flores (@VicenteFlores1)
- **Herramienta y modelo:** ChatGPT (GPT-6)
- **Archivos afectados:** backend/src/controladores/auth.js

## Objetivo

Revisar la generación del token JWT durante el registro de
usuarios y corregir los errores relacionados con el rol,
el secreto y la duración del token.

## Conversación (texto completo, sin editar)

### Prompt 1
const token = await jwt.sign(
    { id: usuario.id, rol: 'admin' },
    'secreto',
    { expires: expiracion }
  );
podrias revisar esta parte del codigo si es que tiene un error o le falta algo, y entregame el codigo completo corregido, indica las partes en las que tiene errores o las partes que le faltan y explicalas


### Respuesta 1

El código presenta tres errores y un uso innecesario de await.
Código corregido
const token = jwt.sign(
  { id: usuario.id, rol: usuario.rol },
  secreto,
  { expiresIn: expiracion }
);
Explicación de los errores
1. Uso innecesario de await
Original:
const token = await jwt.sign(
Corregido:
const token = jwt.sign(
El método jwt.sign() funciona de manera síncrona cuando se utiliza sin una función de retorno. Por eso, await es innecesario, aunque no impide su funcionamiento.
2. Asignación incorrecta del rol
Original:
{ id: usuario.id, rol: 'admin' }
Corregido:
{ id: usuario.id, rol: usuario.rol }
Estabas asignando el rol de administrador a todos los usuarios registrados dentro del token. Esto podría provocar problemas de seguridad si alguna ruta confía en ese valor. Debes utilizar el rol real del usuario almacenado en la base de datos.
3. Uso incorrecto del secreto
Original:
'secreto',
Corregido:
secreto,
Al utilizar comillas, estás pasando literalmente la palabra 'secreto' en lugar del valor de la variable importada desde config.js, que contiene el secreto configurado en .env.
4. Nombre incorrecto de la propiedad de expiración
Original:
{ expires: expiracion }
Corregido:
{ expiresIn: expiracion }
La librería jsonwebtoken utiliza la propiedad expiresIn para establecer la duración del token. La propiedad expires no es válida y puede provocar un error al generar el JWT.

## Qué se incorporó al proyecto

Se corrigió la generación del token JWT utilizando el rol
real del usuario registrado, la variable secreto importada
desde la configuración y la propiedad expiresIn para
establecer la duración del token.

También se eliminó el uso innecesario de await en jwt.sign().
## Verificación
Se comprobó la sintaxis del archivo mediante el comando
node --check backend/src/controladores/auth.js y no se
detectaron errores de sintaxis.



Se realizaron pruebas desde la terminal de Visual Studio Code.

- Se registró un usuario correctamente (201).
- Se comprobó que los datos inválidos devuelven un error 422.
- Se comprobó que no se permiten correos repetidos.
- Se inició sesión con el usuario registrado (200).
- Se comprobó el acceso al perfil con los tokens generados
  durante el registro y el inicio de sesión (200).
- Se verificó que el usuario mantiene el rol de árbitro.