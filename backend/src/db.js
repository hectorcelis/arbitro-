import { Sequelize } from 'sequelize';

export const db = new Sequelize({
  dialect: 'sqlite',
  storage: './datos/actas.sqlite',
  logging: false,
});