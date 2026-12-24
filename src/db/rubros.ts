/** Rubros (partidas) del presupuesto de una obra, con lo gastado y su último avance. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { RubroResumen } from '../lib/desvio';
import { redondear } from '../lib/format';

export type Rubro = RubroResumen & { obra_id: number; orden: number; ultimo_gasto: string | null };

const SELECT_RUBRO = `
  SELECT r.id, r.obra_id, r.nombre, r.categoria, r.presupuesto, r.orden,
    COALESCE((SELECT SUM(g.monto) FROM gastos g WHERE g.rubro_id = r.id), 0) AS gastado,
    (SELECT COUNT(*) FROM gastos g WHERE g.rubro_id = r.id) AS cantidad,
    (SELECT MAX(g.fecha) FROM gastos g WHERE g.rubro_id = r.id) AS ultimo_gasto,
    (SELECT a.porcentaje FROM avances a WHERE a.rubro_id = r.id ORDER BY a.fecha DESC, a.id DESC LIMIT 1) AS avance
  FROM rubros r`;

export function listarRubros(db: SQLiteDatabase, obraId: number): Promise<Rubro[]> {
  return db.getAllAsync<Rubro>(`${SELECT_RUBRO} WHERE r.obra_id = ? ORDER BY r.orden, r.id`, obraId);
}

export function obtenerRubro(db: SQLiteDatabase, id: number): Promise<Rubro | null> {
  return db.getFirstAsync<Rubro>(`${SELECT_RUBRO} WHERE r.id = ?`, id);
}

/** Compatibilidad con la versión base: resumen de rubros de una obra. */
export const resumenPorRubro = listarRubros;

export async function guardarRubro(db: SQLiteDatabase, obraId: number, d: { nombre: string; presupuesto: number; categoria: string }, id?: number): Promise<number> {
  if (id) {
    await db.runAsync('UPDATE rubros SET nombre = ?, presupuesto = ?, categoria = ? WHERE id = ?', d.nombre.trim(), redondear(d.presupuesto), d.categoria, id);
    return id;
  }
  const orden = await db.getFirstAsync<{ n: number }>('SELECT COALESCE(MAX(orden), -1) + 1 AS n FROM rubros WHERE obra_id = ?', obraId);
  const r = await db.runAsync('INSERT INTO rubros (obra_id, nombre, presupuesto, categoria, orden) VALUES (?, ?, ?, ?, ?)', obraId, d.nombre.trim(), redondear(d.presupuesto), d.categoria, orden?.n ?? 0);
  return r.lastInsertRowId;
}

export function crearRubro(db: SQLiteDatabase, obraId: number, nombre: string, presupuesto: number, categoria = 'otros'): Promise<number> {
  return guardarRubro(db, obraId, { nombre, presupuesto, categoria });
}

/** Archivos de un rubro: comprobantes de sus gastos y fotos de sus avances. */
async function archivosDeRubro(db: SQLiteDatabase, id: number): Promise<string[]> {
  const c = await db.getAllAsync<{ uri: string }>('SELECT comprobante_uri AS uri FROM gastos WHERE rubro_id = ? AND comprobante_uri IS NOT NULL', id);
  const f = await db.getAllAsync<{ uri: string }>('SELECT f.uri FROM fotos f JOIN avances a ON a.id = f.avance_id WHERE a.rubro_id = ?', id);
  return [...c, ...f].map((x) => x.uri);
}

/** Borra el rubro con sus gastos y avances. Devuelve los archivos que hay que borrar del teléfono. */
export async function borrarRubro(db: SQLiteDatabase, id: number): Promise<string[]> {
  const archivos = await archivosDeRubro(db, id);
  await db.runAsync('DELETE FROM rubros WHERE id = ?', id);
  return archivos;
}

/** Sube o baja un rubro en la lista (intercambia el orden con el vecino). */
export async function moverRubro(db: SQLiteDatabase, obraId: number, id: number, direccion: -1 | 1): Promise<void> {
  const lista = await db.getAllAsync<{ id: number }>('SELECT id FROM rubros WHERE obra_id = ? ORDER BY orden, id', obraId);
  const i = lista.findIndex((r) => r.id === id);
  const j = i + direccion;
  if (i < 0 || j < 0 || j >= lista.length) return;
  [lista[i], lista[j]] = [lista[j], lista[i]];
  await db.withTransactionAsync(async () => {
    for (const [orden, r] of lista.entries()) await db.runAsync('UPDATE rubros SET orden = ? WHERE id = ?', orden, r.id);
  });
}
