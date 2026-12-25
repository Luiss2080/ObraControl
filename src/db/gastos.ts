/** Gastos reales: alta, edición (RP-01 recalcula el desvío al leer), borrado con su foto (RP-02) e historial. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { redondear } from '../lib/format';

export type Gasto = {
  id: number;
  rubro_id: number;
  descripcion: string;
  monto: number;
  fecha: string;
  proveedor: string | null;
  comprobante_uri: string | null;
  medio: string;
  cantidad: string | null;
  registrado_por: string | null;
  actualizado_en: string | null;
  rubro: string;
  categoria: string;
  obra_id: number;
  obra: string;
};

const SELECT_GASTO = `
  SELECT g.*, r.nombre AS rubro, r.categoria, r.obra_id, o.nombre AS obra
  FROM gastos g JOIN rubros r ON r.id = g.rubro_id JOIN obras o ON o.id = r.obra_id`;

export type FiltroGastos = { obraId?: number | null; rubroId?: number | null; desde?: string | null; hasta?: string | null; buscar?: string; conFoto?: boolean; limite?: number };

export function listarGastos(db: SQLiteDatabase, f: FiltroGastos = {}): Promise<Gasto[]> {
  const donde: string[] = [];
  const p: (string | number)[] = [];
  const filtro = (sql: string, v: string | number) => {
    donde.push(sql);
    p.push(v);
  };
  if (f.obraId) filtro('r.obra_id = ?', f.obraId);
  if (f.rubroId) filtro('g.rubro_id = ?', f.rubroId);
  if (f.desde) filtro('g.fecha >= ?', f.desde);
  if (f.hasta) filtro('g.fecha <= ?', f.hasta);
  if (f.conFoto) donde.push('g.comprobante_uri IS NOT NULL');
  if (f.buscar?.trim()) {
    const t = `%${f.buscar.trim()}%`;
    donde.push('(g.descripcion LIKE ? OR g.proveedor LIKE ? OR r.nombre LIKE ? OR o.nombre LIKE ?)');
    p.push(t, t, t, t);
  }
  const sql = `${SELECT_GASTO} ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''} ORDER BY g.fecha DESC, g.id DESC ${f.limite ? `LIMIT ${Math.floor(f.limite)}` : ''}`;
  return db.getAllAsync<Gasto>(sql, ...p);
}

export function obtenerGasto(db: SQLiteDatabase, id: number): Promise<Gasto | null> {
  return db.getFirstAsync<Gasto>(`${SELECT_GASTO} WHERE g.id = ?`, id);
}

export type GuardarGasto = { rubroId: number; descripcion: string; monto: number; fecha: string; proveedor: string | null; medio: string; cantidad: string | null; comprobante: string | null; autor: string | null };

/** Guarda el gasto. Al editar devuelve la foto anterior si se reemplazó o se quitó, para borrar el archivo. */
export async function guardarGasto(db: SQLiteDatabase, g: GuardarGasto, id?: number, ahora = new Date().toISOString()): Promise<{ id: number; fotoAnterior: string | null }> {
  const v = [g.rubroId, g.descripcion.trim(), redondear(g.monto), g.fecha, g.proveedor?.trim() || null, g.medio, g.cantidad?.trim() || null, g.comprobante] as const;
  if (id) {
    const antes = await db.getFirstAsync<{ comprobante_uri: string | null }>('SELECT comprobante_uri FROM gastos WHERE id = ?', id);
    await db.runAsync(
      'UPDATE gastos SET rubro_id = ?, descripcion = ?, monto = ?, fecha = ?, proveedor = ?, medio = ?, cantidad = ?, comprobante_uri = ?, actualizado_en = ? WHERE id = ?',
      ...v,
      ahora,
      id,
    );
    const anterior = antes?.comprobante_uri ?? null;
    return { id, fotoAnterior: anterior && anterior !== g.comprobante ? anterior : null };
  }
  const r = await db.runAsync(
    'INSERT INTO gastos (rubro_id, descripcion, monto, fecha, proveedor, medio, cantidad, comprobante_uri, registrado_por, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ...v,
    g.autor,
    ahora,
  );
  return { id: r.lastInsertRowId, fotoAnterior: null };
}

/** Compatibilidad con la versión base. */
export async function crearGasto(db: SQLiteDatabase, rubroId: number, descripcion: string, monto: number, fecha: string, proveedor: string | null = null): Promise<number> {
  return (await guardarGasto(db, { rubroId, descripcion, monto, fecha, proveedor, medio: 'efectivo', cantidad: null, comprobante: null, autor: null })).id;
}

/** RP-02: borra el gasto y devuelve la ruta de su foto para borrar el archivo. */
export async function borrarGasto(db: SQLiteDatabase, id: number): Promise<string | null> {
  const f = await db.getFirstAsync<{ comprobante_uri: string | null }>('SELECT comprobante_uri FROM gastos WHERE id = ?', id);
  await db.runAsync('DELETE FROM gastos WHERE id = ?', id);
  return f?.comprobante_uri ?? null;
}

/** Vuelve a insertar un gasto borrado (deshacer desde el aviso). */
export async function restaurarGasto(db: SQLiteDatabase, g: Gasto): Promise<void> {
  await db.runAsync(
    'INSERT INTO gastos (id, rubro_id, descripcion, monto, fecha, proveedor, comprobante_uri, medio, cantidad, registrado_por, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)',
    g.id, g.rubro_id, g.descripcion, g.monto, g.fecha, g.proveedor, g.medio, g.cantidad, g.registrado_por, g.actualizado_en,
  );
}

export type Proveedor = { proveedor: string; total: number; cantidad: number; ultimo: string; obras: number };

/** Totales por proveedor (los gastos sin proveedor quedan aparte). */
export function totalesPorProveedor(db: SQLiteDatabase, obraId?: number | null): Promise<Proveedor[]> {
  return db.getAllAsync<Proveedor>(
    `SELECT TRIM(g.proveedor) AS proveedor, SUM(g.monto) AS total, COUNT(*) AS cantidad, MAX(g.fecha) AS ultimo, COUNT(DISTINCT r.obra_id) AS obras
     FROM gastos g JOIN rubros r ON r.id = g.rubro_id
     WHERE g.proveedor IS NOT NULL AND TRIM(g.proveedor) <> '' ${obraId ? 'AND r.obra_id = ?' : ''}
     GROUP BY LOWER(TRIM(g.proveedor)) ORDER BY total DESC`,
    ...(obraId ? [obraId] : []),
  );
}

/** Proveedores ya usados, para sugerirlos al escribir. */
export async function proveedoresUsados(db: SQLiteDatabase): Promise<string[]> {
  return (await db.getAllAsync<{ p: string }>("SELECT TRIM(proveedor) AS p FROM gastos WHERE proveedor IS NOT NULL AND TRIM(proveedor) <> '' GROUP BY LOWER(TRIM(proveedor)) ORDER BY MAX(fecha) DESC LIMIT 30")).map((f) => f.p);
}
