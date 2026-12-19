# Validación de datos del registro de usuarios

- **Fecha:** 2026-12-16
- **Integrante:** Vicente Flores (@VicenteFlores1)
- **Herramienta y modelo:** ChatGPT (GPT-6)
- **Archivos afectados:** backend/src/controladores/auth.js

## Objetivo

Revisar y completar las validaciones del nombre, correo y
contraseña del registro de usuarios, además del manejo de
errores con el código HTTP 422.

## Conversación (texto completo, sin editar)

### Prompt 1
if (nombre.length ___ 2 ___ nombre.length ___ 60) {
    errores.nombre = 'El nombre debe tener entre 2 y 60 caracteres.';
  }

  if (___ /^[^\s@]+@[^\s@]+\.[^\s@]+$/.___(correo)) {
    errores.correo = 'Ingresa un correo válido.';
  }

  if (contrasena.___ < 6) {
    errores.___ = 'La contraseña debe tener al menos 6 caracteres.';
  }

  if (Object.___(errores).length > ___) {
    ___ res.status(___).json({
      error: 'Revisa los datos del formulario.',
      ___,
    });
  }
revisa esta parte del codigo y ve si es que le falta algo o tiene un error, en el caso de que le falte algo o tenga un error entregame como debería ser el codigo original y indicame donde esta el error

### Respuesta 1

La estructura del código está correcta, pero hay 12 espacios ___ que deben completarse con los operadores, métodos y propiedades correspondientes.
Código corregido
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

Explicación de los errores
1. Validación del nombre
Faltaban tres operadores:
- < para comprobar si tiene menos de 2 caracteres.
- || para indicar que basta con que se cumpla una de las dos condiciones.
- > para comprobar si supera los 60 caracteres.
2. Validación del correo
Faltaban dos elementos:
- ! para negar el resultado de la comprobación y detectar correos inválidos.
- .test() para comprobar si el correo cumple con la expresión regular.
3. Validación de la contraseña
Faltaban dos propiedades:
- length para obtener la cantidad de caracteres.
- contrasena para almacenar el mensaje de error en el campo correspondiente del objeto errores.
4. Comprobación de errores
Faltaban cinco elementos:
- keys para obtener las claves del objeto errores.
- 0 para comprobar si se ha registrado al menos un error.
- return para detener la ejecución de la función y evitar que se registre un usuario con datos inválidos.
- 422 para indicar que los datos enviados no cumplen las validaciones.
- errores para devolver los mensajes específicos de cada campo.
Las cuatro condiciones if independientes están bien planteadas, ya que permiten detectar y devolver varios errores en una misma respuesta.


## Qué se incorporó al proyecto

Se incorporaron las validaciones de longitud del nombre,
formato del correo electrónico y longitud mínima de la
contraseña. También se incorporó la comprobación del objeto
de errores para devolver una respuesta HTTP 422 cuando
los datos ingresados sean incorrectos.

