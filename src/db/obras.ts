import type { SQLiteDatabase } from 'expo-sqlite';

export type Obra = { id: number; nombre: string; presupuesto_total: number; fecha_inicio: string | null };
export type ResumenRubro = { id: number; nombre: string; presupuesto: number; gastado: number };

export function listarObras(db: SQLiteDatabase): Promise<Obra[]> {
  return db.getAllAsync<Obra>('SELECT * FROM obras ORDER BY id DESC');
}

export async function crearObra(db: SQLiteDatabase, nombre: string, presupuesto: number, fecha: string): Promise<void> {
  await db.runAsync('INSERT INTO obras (nombre, presupuesto_total, fecha_inicio) VALUES (?, ?, ?)', nombre, presupuesto, fecha);
}

export async function crearRubro(db: SQLiteDatabase, obraId: number, nombre: string, presupuesto: number): Promise<void> {
  await db.runAsync('INSERT INTO rubros (obra_id, nombre, presupuesto) VALUES (?, ?, ?)', obraId, nombre, presupuesto);
}

export async function crearGasto(db: SQLiteDatabase, rubroId: number, descripcion: string, monto: number, fecha: string): Promise<void> {
  await db.runAsync('INSERT INTO gastos (rubro_id, descripcion, monto, fecha) VALUES (?, ?, ?, ?)', rubroId, descripcion, monto, fecha);
}

export function resumenPorRubro(db: SQLiteDatabase, obraId: number): Promise<ResumenRubro[]> {
  return db.getAllAsync<ResumenRubro>(
    `SELECT r.id, r.nombre, r.presupuesto, COALESCE(SUM(g.monto), 0) AS gastado
     FROM rubros r LEFT JOIN gastos g ON g.rubro_id = r.id
     WHERE r.obra_id = ? GROUP BY r.id ORDER BY r.id`,
    obraId,
  );
}
