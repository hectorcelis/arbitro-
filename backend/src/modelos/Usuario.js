import { DataTypes } from 'sequelize';
import { db } from '../db.js';

export const Usuario = db.define(
  'Usuario',
  {
    nombre: {
      type: DataTypes.STRING(60),
      allowNull: false,
      validate: { len: [2, 60] },
    },
    correo: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    hash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    rol: {
      type: DataTypes.ENUM('arbitro', 'admin'),
      allowNull: false,
      defaultValue: 'arbitro',
    },
  },
  {
    defaultScope: {
      attributes: { exclude: ['hash'] },
    },
    scopes: {
      conPassword: {
        attributes: { include: ['hash'] },
      },
    },
  }
);