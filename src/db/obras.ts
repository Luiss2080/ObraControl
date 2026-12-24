/** Obras: alta, edición, borrado (con sus archivos), favoritas y listado con totales. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { redondear } from '../lib/format';

export type Obra = {
  id: number;
  nombre: string;
  presupuesto_total: number;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  cliente: string | null;
  telefono_cliente: string | null;
  direccion: string | null;
  estado: string;
  tipo: string;
  umbral: number;
  nota: string | null;
  favorita: number;
  creado_en: string | null;
};

/** Obra con lo presupuestado (suma de rubros o total cargado), lo gastado y el último avance general. */
export type ObraConTotales = Obra & { presupuesto: number; gastado: number; rubros: number; excedidos: number; avance: number | null; ultimo_avance: string | null };

/** Último avance «de toda la obra» (sin rubro). */
const ULTIMO_AVANCE = `(SELECT a.porcentaje FROM avances a WHERE a.obra_id = o.id AND a.rubro_id IS NULL ORDER BY a.fecha DESC, a.id DESC LIMIT 1)`;

export const SELECT_OBRA = `
  SELECT o.*,
    COALESCE(NULLIF((SELECT SUM(r.presupuesto) FROM rubros r WHERE r.obra_id = o.id), 0), o.presupuesto_total) AS presupuesto,
    COALESCE((SELECT SUM(g.monto) FROM gastos g JOIN rubros r ON r.id = g.rubro_id WHERE r.obra_id = o.id), 0) AS gastado,
    (SELECT COUNT(*) FROM rubros r WHERE r.obra_id = o.id) AS rubros,
    (SELECT COUNT(*) FROM rubros r WHERE r.obra_id = o.id AND (SELECT COALESCE(SUM(g.monto), 0) FROM gastos g WHERE g.rubro_id = r.id) > r.presupuesto) AS excedidos,
    ${ULTIMO_AVANCE} AS avance,
    (SELECT MAX(a.fecha) FROM avances a WHERE a.obra_id = o.id) AS ultimo_avance
  FROM obras o`;

export type FiltroObras = { buscar?: string; estado?: string | null; favoritas?: boolean };

export function listarObras(db: SQLiteDatabase, f: FiltroObras = {}): Promise<ObraConTotales[]> {
  const donde: string[] = [];
  const p: (string | number)[] = [];
  if (f.buscar?.trim()) {
    donde.push('(o.nombre LIKE ? OR o.cliente LIKE ? OR o.direccion LIKE ?)');
    const t = `%${f.buscar.trim()}%`;
    p.push(t, t, t);
  }
  if (f.estado) {
    donde.push('o.estado = ?');
    p.push(f.estado);
  }
  if (f.favoritas) donde.push('o.favorita = 1');
  const sql = `${SELECT_OBRA} ${donde.length ? `WHERE ${donde.join(' AND ')}` : ''}
    ORDER BY CASE o.estado WHEN 'en_curso' THEN 0 WHEN 'pausada' THEN 1 ELSE 2 END, o.favorita DESC, o.fecha_inicio DESC, o.id DESC`;
  return db.getAllAsync<ObraConTotales>(sql, ...p);
}

export function obtenerObra(db: SQLiteDatabase, id: number): Promise<ObraConTotales | null> {
  return db.getFirstAsync<ObraConTotales>(`${SELECT_OBRA} WHERE o.id = ?`, id);
}

export type GuardarObra = {
  nombre: string;
  presupuesto: number;
  fecha: string;
  fechaFin: string | null;
  cliente: string | null;
  telefono: string | null;
  direccion: string | null;
  tipo: string;
  umbral: number;
  nota: string | null;
};

const limpio = (t: string | null) => t?.trim() || null;

export async function guardarObra(db: SQLiteDatabase, o: GuardarObra, id?: number, ahora = new Date().toISOString()): Promise<number> {
  const v = [o.nombre.trim(), redondear(o.presupuesto), o.fecha, o.fechaFin, limpio(o.cliente), limpio(o.telefono), limpio(o.direccion), o.tipo, o.umbral, limpio(o.nota)] as const;
  if (id) {
    await db.runAsync(
      'UPDATE obras SET nombre = ?, presupuesto_total = ?, fecha_inicio = ?, fecha_fin = ?, cliente = ?, telefono_cliente = ?, direccion = ?, tipo = ?, umbral = ?, nota = ? WHERE id = ?',
      ...v,
      id,
    );
    return id;
  }
  const r = await db.runAsync(
    'INSERT INTO obras (nombre, presupuesto_total, fecha_inicio, fecha_fin, cliente, telefono_cliente, direccion, tipo, umbral, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    ...v,
    ahora,
  );
  return r.lastInsertRowId;
}

/** Compatibilidad con la versión base (alta con nombre, presupuesto y fecha). */
export function crearObra(db: SQLiteDatabase, nombre: string, presupuesto: number, fecha: string): Promise<number> {
  return guardarObra(db, { nombre, presupuesto, fecha, fechaFin: null, cliente: null, telefono: null, direccion: null, tipo: 'vivienda', umbral: 90, nota: null });
}

export async function cambiarEstadoObra(db: SQLiteDatabase, id: number, estado: string): Promise<void> {
  await db.runAsync('UPDATE obras SET estado = ? WHERE id = ?', estado, id);
}

export async function marcarFavorita(db: SQLiteDatabase, id: number, favorita: boolean): Promise<void> {
  await db.runAsync('UPDATE obras SET favorita = ? WHERE id = ?', favorita ? 1 : 0, id);
}

/** Archivos (comprobantes y fotos de avance) de una obra, para borrarlos junto con ella. */
export async function archivosDeObra(db: SQLiteDatabase, id: number): Promise<string[]> {
  const comprobantes = await db.getAllAsync<{ uri: string }>(
    'SELECT g.comprobante_uri AS uri FROM gastos g JOIN rubros r ON r.id = g.rubro_id WHERE r.obra_id = ? AND g.comprobante_uri IS NOT NULL',
    id,
  );
  const fotos = await db.getAllAsync<{ uri: string }>('SELECT f.uri FROM fotos f JOIN avances a ON a.id = f.avance_id WHERE a.obra_id = ?', id);
  return [...comprobantes, ...fotos].map((f) => f.uri);
}

/** Borra la obra con sus rubros, gastos, avances y fotos (ON DELETE CASCADE). Devuelve los archivos a borrar. */
export async function borrarObra(db: SQLiteDatabase, id: number): Promise<string[]> {
  const archivos = await archivosDeObra(db, id);
  await db.runAsync('DELETE FROM obras WHERE id = ?', id);
  return archivos;
}

/** Privacidad: borra obras, rubros, gastos, avances, avisos y reclamos; devuelve las fotos para borrarlas del teléfono. */
export async function vaciarDatos(db: SQLiteDatabase): Promise<string[]> {
  const fotos = [
    ...(await db.getAllAsync<{ u: string }>('SELECT comprobante_uri AS u FROM gastos WHERE comprobante_uri IS NOT NULL')),
    ...(await db.getAllAsync<{ u: string }>('SELECT uri AS u FROM fotos')),
  ].map((f) => f.u);
  await db.withTransactionAsync(async () => {
    for (const tabla of ['fotos', 'avances', 'gastos', 'rubros', 'obras', 'avisos_leidos', 'reclamos']) await db.runAsync(`DELETE FROM ${tabla}`);
  });
  return fotos;
}
