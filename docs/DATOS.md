# Modelo de datos — ObraControl

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `obras`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| presupuesto_total | REAL | Importe en Bs, mayor o igual a 0 |
| fecha_inicio | TEXT | Fecha en formato ISO 8601 |

### `rubros`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| obra_id | INTEGER | Referencia a la tabla relacionada |
| nombre | TEXT | Texto |
| presupuesto | REAL | Número |

### `gastos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| rubro_id | INTEGER | Referencia a la tabla relacionada |
| descripcion | TEXT | Texto |
| monto | REAL | Importe en Bs, mayor o igual a 0 |
| fecha | TEXT | Fecha en formato ISO 8601 |
| proveedor | TEXT | Texto |

### `avances`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| obra_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |
| porcentaje | REAL | Número |
| nota | TEXT | Texto |

### `fotos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| avance_id | INTEGER | Referencia a la tabla relacionada |
| uri | TEXT | Ruta local del archivo |
| fecha | TEXT | Fecha en formato ISO 8601 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Historial de gastos por rubro

La tabla `gastos` ya tiene los campos necesarios (proveedor, fecha).

Regla a respetar: Editar un gasto recalcula el desvío.

### HU-02 Foto del comprobante

Columnas nuevas en `gastos`:

```sql
ALTER TABLE gastos ADD COLUMN foto_uri TEXT;
```

- `foto_uri`: ruta local del archivo.

Regla a respetar: Borrar el gasto borra su foto.

### HU-03 Avance de obra

La tabla `avances` ya tiene los campos necesarios (obra_id, porcentaje, nota, fecha).

Tabla nueva `avance_fotos`:

```sql
CREATE TABLE avance_fotos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  avance_id INTEGER,
  uri TEXT
);
```

- `avance_id`: referencia a la tabla relacionada.
- `uri`: ruta local del archivo.

Regla a respetar: El porcentaje va de 0 a 100.

### HU-04 Reporte semanal en PDF

No agrega tablas: se resuelve con una consulta del período.

### HU-05 Exportación CSV

No agrega tablas: se resuelve con una consulta de gastos.

## 3. Integridad y validaciones
- RP-01: Editar un gasto recalcula el desvío. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Borrar el gasto borra su foto. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: El porcentaje va de 0 a 100. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Sin avances en la semana se indica. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Se escapan comas y comillas. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
