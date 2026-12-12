# Corrección de los campos del modelo Partido

Fecha: 2026-12-11

Integrante: @hectorcelis

Herramienta: ChatGPT

Archivo: `backend/src/modelos/Partido.js`

## Consulta original

```js
 golesLocal: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
      validate: { min: 0 },
    },
    golesVisitante: {
      type: DataTypes.INT,
      allowNull: false,
      defaultValue: 0,
      validate: { min: 0 },
    },
    amarillasLocal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { max: 0 },
    },
    amarillasVisitante: {
      type: DataTypes.INTEGER,
      allowNull: false
      defaultValue: 0,
      validate: { min: 0 },
    },
    rojasLocal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultvalue: 0,
      validate: { min: 0 },
    },
    rojasVisitante: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: { min: -1 },
    },
    cambios: {
      type: DataTypes.JSONB,
    },
    incidencias: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '',
    }, revisa este codigo si encuentras errores corrigelo y me vas explicando donde encontraste los errores y agregalo al registro de ia si hay errores 
```

## Respuesta de la IA

El error que impide cargar el archivo está en **`amarillasVisitante`**. Falta una coma después de `allowNull: false`. Los demás cambios tienen que ver con los tipos de datos y con qué valores acepta cada campo.

| Campo | Qué encontré y cómo se corrige |
|---|---|
| `golesLocal` | `allowNull: true` permite guardar `null`. Usa `false`. El valor por defecto `0` se aplica cuando omites los goles. |
| `golesVisitante` | El tipo entero se escribe `DataTypes.INTEGER` en Sequelize. |
| `amarillasLocal` | `max: 0` rechazaría una amarilla y permitiría números negativos. Con `min: 0` puedes guardar 0, 1, 2 o más. |
| `amarillasVisitante` | Agrega la coma en `allowNull: false,` para separar esa opción de `defaultValue`. |
| `rojasLocal` | Escribiste `defaultvalue`. Sequelize reconoce `defaultValue`, con la **V** mayúscula. |
| `rojasVisitante` | `min: -1` permitiría registrar −1 tarjetas. Cámbialo a `min: 0`. |
| `cambios` | `JSONB` es de PostgreSQL. Para guardar quién entra y quién sale en tu proyecto con SQLite, usa `DataTypes.JSON`. |
| `incidencias` | `STRING` es válido. Aquí elegimos `TEXT` para que el árbitro pueda escribir una descripción larga. |

**En `backend/src/modelos/Partido.js`**, reemplaza solo el bloque que va de `golesLocal` a `incidencias`, justo después de `idArbitro`. Comprobé la sintaxis de este bloque dentro de una definición de modelo.

```js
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
```

**Registro de IA.** Preparé el registro con tu consulta original y la corrección completa. Descarga el ZIP, descomprímelo y arrastra el archivo `.md` a la carpeta `ia/` de tu Codespace. [Descargar registro de Partido](sandbox:/mnt/data/Registro_IA_Partido.zip)

Luego agrega esta fila al final de `ia/README.md`:

```md
| 2026-12-11 | @hectorcelis | ChatGPT | Corrección de los campos del modelo Partido | [Ver](2026-12-11_hectorcelis_modelo-partido.md) |
```

