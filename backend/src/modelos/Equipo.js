// [IA] inicio · ia/2026-12-11_hectorcelis_modelo-equipo.md
import { DataTypes } from 'sequelize';
import { db } from '../db.js';

export const Equipo = db.define(
  'Equipo',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nombre: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: 'equipos',
    timestamps: false,
  }
);
// [IA] fin