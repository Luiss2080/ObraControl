/** Consultas de resumen: inicio, actividad, avisos, reporte semanal, CSV y estadísticas. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { ObraAviso } from '../lib/avisos';
import { armarReporte, type FilaCsvGasto, type GastoReporte, type Reporte } from '../lib/reporte';
import { listarAvances } from './avances';
import { listarObras, obtenerObra, type ObraConTotales } from './obras';
import { listarRubros } from './rubros';

export type Actividad = { tipo: 'gasto' | 'avance'; id: number; obra_id: number; obra: string; titulo: string; detalle: string | null; monto: number | null; fecha: string; foto: number };

export function actividadReciente(db: SQLiteDatabase, limite = 6, obraId?: number): Promise<Actividad[]> {
  const filtro = obraId ? 'AND o.id = ?' : '';
  return db.getAllAsync<Actividad>(
    `SELECT * FROM (
       SELECT 'gasto' AS tipo, g.id, o.id AS obra_id, o.nombre AS obra, g.descripcion AS titulo, r.nombre AS detalle, g.monto, g.fecha, CASE WHEN g.comprobante_uri IS NULL THEN 0 ELSE 1 END AS foto, g.id AS orden
       FROM gastos g JOIN rubros r ON r.id = g.rubro_id JOIN obras o ON o.id = r.obra_id WHERE 1 = 1 ${filtro}
       UNION ALL
       SELECT 'avance', a.id, o.id, o.nombre, 'Avance al ' || a.porcentaje || ' %', COALESCE(r.nombre, 'Obra completa'), NULL, a.fecha, (SELECT COUNT(*) FROM fotos f WHERE f.avance_id = a.id), a.id
       FROM avances a JOIN obras o ON o.id = a.obra_id LEFT JOIN rubros r ON r.id = a.rubro_id WHERE 1 = 1 ${filtro}
     ) ORDER BY fecha DESC, orden DESC LIMIT ${Math.floor(limite)}`,
    ...(obraId ? [obraId, obraId] : []),
  );
}

export type ResumenInicio = { obras: number; enCurso: number; presupuesto: number; gastado: number; gastadoSemana: number; gastadoMes: number; excedidos: number; sinFoto: number };

export async function resumenInicio(db: SQLiteDatabase, desdeSemana: string, desdeMes: string): Promise<ResumenInicio> {
  const obras = await listarObras(db, { estado: 'en_curso' });
  const total = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM obras');
  const sumar = async (desde: string) =>
    (await db.getFirstAsync<{ s: number }>("SELECT COALESCE(SUM(g.monto), 0) AS s FROM gastos g JOIN rubros r ON r.id = g.rubro_id JOIN obras o ON o.id = r.obra_id WHERE o.estado = 'en_curso' AND g.fecha >= ?", desde))?.s ?? 0;
  const sinFoto = await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM gastos g JOIN rubros r ON r.id = g.rubro_id JOIN obras o ON o.id = r.obra_id WHERE o.estado = 'en_curso' AND g.comprobante_uri IS NULL AND g.fecha >= ?", desdeMes);
  return {
    obras: total?.n ?? 0,
    enCurso: obras.length,
    presupuesto: obras.reduce((s, o) => s + o.presupuesto, 0),
    gastado: obras.reduce((s, o) => s + o.gastado, 0),
    gastadoSemana: await sumar(desdeSemana),
    gastadoMes: await sumar(desdeMes),
    excedidos: obras.reduce((s, o) => s + o.excedidos, 0),
    sinFoto: sinFoto?.n ?? 0,
  };
}

/** Obras en curso con sus rubros, para calcular las alertas. */
export async function obrasParaAvisos(db: SQLiteDatabase): Promise<ObraAviso[]> {
  const obras = await listarObras(db, { estado: 'en_curso' });
  return Promise.all(obras.map(async (o) => ({ ...o, rubros: await listarRubros(db, o.id) })));
}

/** HU-04: datos de la semana. El desvío se calcula con lo gastado hasta el domingo de esa semana. */
export async function datosReporte(db: SQLiteDatabase, obraId: number, desde: string, hasta: string): Promise<{ obra: ObraConTotales; reporte: Reporte } | null> {
  const obra = await obtenerObra(db, obraId);
  if (!obra) return null;
  const rubros = await listarRubros(db, obraId);
  const hastaRubro = await db.getAllAsync<{ id: number; s: number }>(
    'SELECT r.id, COALESCE((SELECT SUM(g.monto) FROM gastos g WHERE g.rubro_id = r.id AND g.fecha <= ?), 0) AS s FROM rubros r WHERE r.obra_id = ?',
    hasta,
    obraId,
  );
  const gastosSemana = await db.getAllAsync<GastoReporte>(
    'SELECT g.fecha, g.descripcion, g.proveedor, g.monto, g.rubro_id, r.nombre AS rubro, g.medio, g.comprobante_uri FROM gastos g JOIN rubros r ON r.id = g.rubro_id WHERE r.obra_id = ? AND g.fecha BETWEEN ? AND ? ORDER BY g.fecha, g.id',
    obraId,
    desde,
    hasta,
  );
  const avances = await listarAvances(db, obraId, { desde, hasta });
  const general = await db.getFirstAsync<{ p: number }>('SELECT porcentaje AS p FROM avances WHERE obra_id = ? AND rubro_id IS NULL AND fecha <= ? ORDER BY fecha DESC, id DESC LIMIT 1', obraId, hasta);
  const anterior = await db.getFirstAsync<{ p: number }>('SELECT porcentaje AS p FROM avances WHERE obra_id = ? AND rubro_id IS NULL AND fecha < ? ORDER BY fecha DESC, id DESC LIMIT 1', obraId, desde);
  const reporte = armarReporte({
    desde,
    hasta,
    presupuestoTotal: obra.presupuesto_total,
    umbral: obra.umbral,
    rubros: rubros.map((r) => ({ ...r, gastadoHasta: hastaRubro.find((h) => h.id === r.id)?.s ?? 0 })),
    gastosSemana,
    avancesSemana: [...avances].reverse().map((a) => ({ fecha: a.fecha, porcentaje: a.porcentaje, nota: a.nota, rubro: a.rubro, fotos: a.fotos })),
    avanceGeneral: general?.p ?? null,
    avanceAnterior: anterior?.p ?? null,
  });
  return { obra, reporte };
}

/** HU-05: filas del CSV de una obra (o de todas). */
export function filasCsv(db: SQLiteDatabase, obraId?: number | null): Promise<FilaCsvGasto[]> {
  return db.getAllAsync<FilaCsvGasto>(
    `SELECT g.fecha, o.nombre AS obra, r.nombre AS rubro, g.descripcion, g.proveedor, g.medio, g.cantidad, g.monto
     FROM gastos g JOIN rubros r ON r.id = g.rubro_id JOIN obras o ON o.id = r.obra_id ${obraId ? 'WHERE o.id = ?' : ''}
     ORDER BY o.nombre, g.fecha, g.id`,
    ...(obraId ? [obraId] : []),
  );
}

export type Estadisticas = {
  porMes: { mes: string; total: number; conFoto: number }[];
  porCategoria: { categoria: string; total: number }[];
  porObra: { id: number; nombre: string; presupuesto: number; gastado: number }[];
  porMedio: { medio: string; total: number }[];
};

export async function estadisticas(db: SQLiteDatabase, desdeMes: string): Promise<Estadisticas> {
  const [porMes, porCategoria, obras, porMedio] = await Promise.all([
    db.getAllAsync<{ mes: string; total: number; conFoto: number }>('SELECT substr(fecha, 1, 7) AS mes, SUM(monto) AS total, SUM(CASE WHEN comprobante_uri IS NOT NULL THEN monto ELSE 0 END) AS conFoto FROM gastos WHERE fecha >= ? GROUP BY mes ORDER BY mes', desdeMes),
    db.getAllAsync<{ categoria: string; total: number }>('SELECT r.categoria, SUM(g.monto) AS total FROM gastos g JOIN rubros r ON r.id = g.rubro_id GROUP BY r.categoria ORDER BY total DESC'),
    listarObras(db),
    db.getAllAsync<{ medio: string; total: number }>('SELECT medio, SUM(monto) AS total FROM gastos GROUP BY medio ORDER BY total DESC'),
  ]);
  return { porMes, porCategoria, porObra: obras.map((o) => ({ id: o.id, nombre: o.nombre, presupuesto: o.presupuesto, gastado: o.gastado })), porMedio };
}
