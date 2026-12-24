/** Reporte semanal (HU-04) y exportación CSV (HU-05): lógica pura, se prueba en Jest. */
import { aCSV } from './csv';
import { avancePonderado, calcularDesvio, nivelDesvio, resumirObra, type Nivel, type RubroResumen } from './desvio';
import { diasEntre, sumarDias } from './fechas';
import { redondear } from './format';
import { textoMedio } from './obra';

/** Semana de lunes a domingo que contiene la fecha. */
export function semanaDe(iso: string): { desde: string; hasta: string } {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  const dia = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  const desde = sumarDias(iso.slice(0, 10), -((dia + 6) % 7));
  return { desde, hasta: sumarDias(desde, 6) };
}

/** Las últimas N semanas (la actual primero), para elegir cuál reportar. */
export function ultimasSemanas(hoy: string, n = 8): { desde: string; hasta: string }[] {
  const actual = semanaDe(hoy);
  return Array.from({ length: n }, (_, i) => ({ desde: sumarDias(actual.desde, -7 * i), hasta: sumarDias(actual.hasta, -7 * i) }));
}

export type GastoReporte = { fecha: string; descripcion: string; proveedor: string | null; monto: number; rubro_id: number; rubro: string; medio: string; comprobante_uri: string | null };
export type AvanceReporte = { fecha: string; porcentaje: number; nota: string | null; rubro: string | null; fotos: string[] };

export type FilaRubroReporte = { nombre: string; categoria: string; presupuesto: number; gastado: number; semana: number; porcentaje: number; nivel: Nivel; diferencia: number; avance: number | null };

export type Reporte = {
  desde: string;
  hasta: string;
  rubros: FilaRubroReporte[];
  presupuesto: number;
  gastado: number;
  gastadoSemana: number;
  disponible: number;
  porcentaje: number;
  nivel: Nivel;
  avance: number | null;
  /** Diferencia de avance contra el registro anterior a la semana. */
  avanceSemana: number | null;
  avances: AvanceReporte[];
  /** RP-04: true cuando no hubo avances en la semana (el reporte lo dice). */
  sinAvances: boolean;
  gastosSemana: GastoReporte[];
  fotos: string[];
  comprobantes: number;
};

export const MENSAJE_SIN_AVANCES = 'Sin avances registrados en la semana.';

/**
 * Arma el reporte de la semana: desvío por rubro con lo acumulado hasta el domingo, lo gastado en la
 * semana, avances con sus fotos y el avance actual. `avanceAnterior` es el último avance general antes del lunes.
 */
export function armarReporte(p: {
  desde: string;
  hasta: string;
  presupuestoTotal: number;
  umbral: number;
  rubros: (Pick<RubroResumen, 'id' | 'nombre' | 'categoria' | 'presupuesto' | 'avance'> & { gastadoHasta: number })[];
  gastosSemana: GastoReporte[];
  avancesSemana: AvanceReporte[];
  avanceGeneral: number | null;
  avanceAnterior: number | null;
}): Reporte {
  const filas: FilaRubroReporte[] = p.rubros.map((r) => {
    const semana = redondear(p.gastosSemana.filter((g) => g.rubro_id === r.id).reduce((s, g) => s + g.monto, 0));
    const d = calcularDesvio(r.presupuesto, r.gastadoHasta);
    return { nombre: r.nombre, categoria: r.categoria, presupuesto: r.presupuesto, gastado: r.gastadoHasta, semana, porcentaje: d.porcentaje, nivel: nivelDesvio(r.presupuesto, r.gastadoHasta, p.umbral), diferencia: d.diferencia, avance: r.avance };
  });
  const res = resumirObra(p.presupuestoTotal, filas, p.umbral);
  const avance = p.avanceGeneral ?? avancePonderado(p.rubros);
  const generales = p.avancesSemana.filter((a) => a.rubro == null);
  const avanceSemana = generales.length && avance != null ? redondear(avance - (p.avanceAnterior ?? 0)) : null;
  return {
    desde: p.desde,
    hasta: p.hasta,
    rubros: filas,
    presupuesto: res.presupuesto,
    gastado: res.gastado,
    gastadoSemana: redondear(p.gastosSemana.reduce((s, g) => s + g.monto, 0)),
    disponible: res.disponible,
    porcentaje: res.desvio.porcentaje,
    nivel: res.nivel,
    avance,
    avanceSemana,
    avances: p.avancesSemana,
    sinAvances: p.avancesSemana.length === 0,
    gastosSemana: p.gastosSemana,
    fotos: p.avancesSemana.flatMap((a) => a.fotos),
    comprobantes: p.gastosSemana.filter((g) => g.comprobante_uri).length,
  };
}

/** Días que faltan para la entrega (negativo si está atrasada); null sin fecha de entrega. */
export function diasParaEntrega(fechaFin: string | null, hoy: string): number | null {
  return fechaFin ? diasEntre(hoy, fechaFin) : null;
}

export type FilaCsvGasto = { fecha: string; obra: string; rubro: string; descripcion: string; proveedor: string | null; medio: string; cantidad: string | null; monto: number };

/**
 * HU-05: CSV de los gastos de la obra. RP-05: escapa comas, comillas y saltos (aCSV). Los montos van
 * con punto decimal y la última fila es el total, que suma igual que la app.
 */
export function csvGastos(filas: FilaCsvGasto[]): string {
  const total = redondear(filas.reduce((s, f) => s + f.monto, 0));
  const cuerpo = filas.map((f) => [f.fecha, f.obra, f.rubro, f.descripcion, f.proveedor ?? '', textoMedio(f.medio), f.cantidad ?? '', f.monto.toFixed(2)]);
  return '\uFEFF' + aCSV(['Fecha', 'Obra', 'Rubro', 'Descripción', 'Proveedor', 'Medio', 'Cantidad', 'Monto (Bs)'], [...cuerpo, ['', '', '', 'TOTAL', '', '', '', total.toFixed(2)]]);
}

/** Suma de la columna de montos de un CSV de gastos (sin la fila del total): sirve para comprobarlo. */
export function sumaCsv(csv: string): number {
  const lineas = csv.replace('\uFEFF', '').split('\n').slice(1, -1);
  return redondear(lineas.reduce((s, l) => s + Number(l.slice(l.lastIndexOf(',') + 1)), 0));
}
