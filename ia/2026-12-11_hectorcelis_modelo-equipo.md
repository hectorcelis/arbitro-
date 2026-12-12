# Corrección del modelo Equipo

Fecha: 2026-12-11

Integrante: @hectorcelis

Herramienta: ChatGPT

Archivo: `backend/src/modelos/Equipo.js`

## Consulta original

```js
import { DataTypes } from 'sequalize';
import db from '../db.js';

export const Equipo = db.define(
  'Equipos',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
    },
    nombre: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'equipo',
    timestamps: true,
  }
); corrige el codigo explicame que esta mal y pon en el registro IA
```

## Respuesta de la IA

El `id` estaba bien. Los dos errores que impedían cargar el modelo estaban en los `import`. Así queda **`backend/src/modelos/Equipo.js`**:

```js
// [IA] inicio · ia/2026-12-11_hectorcelis_modelo-equipo.md
import { DataTypes } from 'sequelize';
import { db } from '../db.js';

export const Equipo = db.define(
  'Equipo',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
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
```

**Qué cambió y por qué**

- **`sequelize`** es el nombre del paquete que instalaste. Con `sequalize`, Node busca otro paquete.
- **`import { db }`** lleva llaves porque en `db.js` escribiste `export const db`.
- **`'Equipo'` y `'equipos'`** son el nombre del modelo y el de la tabla, respectivamente. Tus nombres eran válidos, pero estos coinciden con los que elegimos para el proyecto.
- **`allowNull: false`** hace obligatorio el nombre. **`unique: true`** evita que guardes dos equipos con el mismo nombre.
- **`timestamps: false`** deja la tabla con `id` y `nombre`, igual que en tu JSON. Con `true`, Sequelize también agrega `createdAt` y `updatedAt`.

**Registro de IA.** Dejé tu consulta original y esta respuesta en [2026-12-11_hectorcelis_modelo-equipo.md](sandbox:/mnt/data/2026-12-11_hectorcelis_modelo-equipo.md). Para incluirlo en tu próximo commit, guarda ese archivo en la carpeta `ia/` de tu Codespace y pega esta fila al final de `ia/README.md`:

```md
| 2026-12-11 | @hectorcelis | ChatGPT | Corrección del modelo Equipo | [Ver](2026-12-11_hectorcelis_modelo-equipo.md) |
```

