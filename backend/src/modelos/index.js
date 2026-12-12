import { Usuario } from './Usuario.js';
import { Equipo } from './Equipo.js';
import { Partido } from './Partido.js';

// Árbitro
Partido.belongsTo(Usuario, { as: 'arbitro', foreignKey: 'idArbitro' });
Usuario.hasMany(Partido, { as: 'partidosDirigidos', foreignKey: 'idArbitro' });

// Equipo local
Partido.belongsTo(Equipo, { as: 'equipoLocal', foreignKey: 'idEquipoLocal' });
Equipo.hasMany(Partido, { as: 'partidosComoLocal', foreignKey: 'idEquipoLocal' });

// Equipo visitante
Partido.belongsTo(Equipo, { as: 'equipoVisitante', foreignKey: 'idEquipoVisitante' });
Equipo.hasMany(Partido, { as: 'partidosComoVisitante', foreignKey: 'idEquipoVisitante' });

export { Usuario, Equipo, Partido };