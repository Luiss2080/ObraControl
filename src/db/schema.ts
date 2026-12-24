// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE obras (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, presupuesto_total REAL NOT NULL DEFAULT 0, fecha_inicio TEXT);
CREATE TABLE rubros (id INTEGER PRIMARY KEY AUTOINCREMENT, obra_id INTEGER NOT NULL REFERENCES obras(id) ON DELETE CASCADE, nombre TEXT NOT NULL, presupuesto REAL NOT NULL DEFAULT 0);
CREATE TABLE gastos (id INTEGER PRIMARY KEY AUTOINCREMENT, rubro_id INTEGER NOT NULL REFERENCES rubros(id) ON DELETE CASCADE, descripcion TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT NOT NULL, proveedor TEXT);
CREATE TABLE avances (id INTEGER PRIMARY KEY AUTOINCREMENT, obra_id INTEGER NOT NULL REFERENCES obras(id) ON DELETE CASCADE, fecha TEXT NOT NULL, porcentaje REAL NOT NULL, nota TEXT);`,
  `ALTER TABLE gastos ADD COLUMN comprobante_uri TEXT;
CREATE TABLE fotos (id INTEGER PRIMARY KEY AUTOINCREMENT, avance_id INTEGER NOT NULL REFERENCES avances(id) ON DELETE CASCADE, uri TEXT NOT NULL, fecha TEXT NOT NULL);`,
  // v3: obras con cliente, dirección, plazo, estado y umbral de alerta; rubros con categoría y orden;
  // gastos con medio, cantidad y autor; avance por rubro; empresa, ajustes, avisos leídos, reclamos e índices.
  // La foto del comprobante reutiliza gastos.comprobante_uri (DATOS.md la llama foto_uri) y las fotos
  // del avance reutilizan la tabla «fotos» (DATOS.md la llama avance_fotos).
  `ALTER TABLE obras ADD COLUMN cliente TEXT;
ALTER TABLE obras ADD COLUMN telefono_cliente TEXT;
ALTER TABLE obras ADD COLUMN direccion TEXT;
ALTER TABLE obras ADD COLUMN fecha_fin TEXT;
ALTER TABLE obras ADD COLUMN estado TEXT NOT NULL DEFAULT 'en_curso';
ALTER TABLE obras ADD COLUMN tipo TEXT NOT NULL DEFAULT 'vivienda';
ALTER TABLE obras ADD COLUMN umbral REAL NOT NULL DEFAULT 90;
ALTER TABLE obras ADD COLUMN nota TEXT;
ALTER TABLE obras ADD COLUMN favorita INTEGER NOT NULL DEFAULT 0;
ALTER TABLE obras ADD COLUMN creado_en TEXT;
ALTER TABLE rubros ADD COLUMN categoria TEXT NOT NULL DEFAULT 'otros';
ALTER TABLE rubros ADD COLUMN orden INTEGER NOT NULL DEFAULT 0;
ALTER TABLE gastos ADD COLUMN medio TEXT NOT NULL DEFAULT 'efectivo';
ALTER TABLE gastos ADD COLUMN cantidad TEXT;
ALTER TABLE gastos ADD COLUMN registrado_por TEXT;
ALTER TABLE gastos ADD COLUMN actualizado_en TEXT;
ALTER TABLE avances ADD COLUMN rubro_id INTEGER REFERENCES rubros(id) ON DELETE CASCADE;
ALTER TABLE avances ADD COLUMN registrado_por TEXT;
CREATE TABLE IF NOT EXISTS negocio (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT, logo_uri TEXT, telefono TEXT, condiciones TEXT);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT);
CREATE INDEX IF NOT EXISTS idx_rubros_obra ON rubros (obra_id, orden);
CREATE INDEX IF NOT EXISTS idx_gastos_rubro ON gastos (rubro_id, fecha);
CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos (fecha);
CREATE INDEX IF NOT EXISTS idx_avances_obra ON avances (obra_id, fecha);
CREATE INDEX IF NOT EXISTS idx_fotos_avance ON fotos (avance_id);
CREATE INDEX IF NOT EXISTS idx_obras_estado ON obras (estado, fecha_inicio);
CREATE INDEX IF NOT EXISTS idx_reclamos_estado ON reclamos (estado, creado_en)`,
];

/** Tablas de datos de una empresa, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['obras', 'rubros', 'gastos', 'avances', 'fotos', 'negocio', 'ajustes', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con rol y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, tienda TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, avatar TEXT);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
