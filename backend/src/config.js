export const puerto = Number(process.env.PUERTO);
export const secreto = process.env.JWT_SECRETO?.trim();
export const expiracion = process.env.JWT_EXPIRA?.trim();
export const origen = process.env.ORIGEN_FRONTEND?.trim();

if (!process.env.PUERTO?.trim() || !secreto || !expiracion || !origen) {
    throw new Error('Faltan variables de entorno en el archivo .env');
}

if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error('El puerto debe ser un número entero entre 1 y 65535');
}