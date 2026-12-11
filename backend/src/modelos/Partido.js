import { DataTypes } from 'sequelize';
import { db } from '../db.js';

export const Partido = db.define(
  'Partido',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    fecha: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    idEquipoLocal: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    idEquipoVisitante: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    idArbitro: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    // [IA] inicio · ia/2026-12-11_hectorcelis_modelo-partido.md
    golesLocal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    golesVisitante: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    amarillasLocal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    amarillasVisitante: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    rojasLocal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    rojasVisitante: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    cambios: {
      type: DataTypes.JSON,
    },
    incidencias: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: '',
    },
    // [IA] fin
  },
  {
    tableName: 'partidos',
    timestamps: false,
  }
);
