/** Desvío presupuesto contra real, por rubro y por obra (RB-05: todo sale de los movimientos). */
import { redondear } from './format';

export type Desvio = { diferencia: number; porcentaje: number; excedido: boolean };

/** Compara lo gastado con lo presupuestado. El porcentaje es lo consumido del presupuesto. */
export function calcularDesvio(presupuesto: number, gastado: number): Desvio {
  const diferencia = redondear(gastado - presupuesto);
  const porcentaje = presupuesto > 0 ? Math.round((gastado / presupuesto) * 100) : 0;
  return { diferencia, porcentaje, excedido: diferencia > 0 };
}

/** Semáforo del rubro: en regla, cerca del límite (umbral) o con sobrecosto. */
export type Nivel = 'ok' | 'cerca' | 'sobrecosto';

export function nivelDesvio(presupuesto: number, gastado: number, umbral = 90): Nivel {
  const d = calcularDesvio(presupuesto, gastado);
  if (d.excedido) return 'sobrecosto';
  if (presupuesto > 0 && d.porcentaje >= umbral) return 'cerca';
  return 'ok';
}

/**
 * Gasto adelantado al avance: si se gastó más de lo que corresponde al avance físico (con un margen),
 * la obra va a terminar pasada aunque todavía no lo esté. `avance` es 0..100.
 */
export function gastoAdelantado(presupuesto: number, gastado: number, avance: number | null, margen = 10): boolean {
  if (avance == null || presupuesto <= 0) return false;
  const consumido = (gastado / presupuesto) * 100;
  return consumido - avance > margen;
}

/** Proyección del costo final con el ritmo actual: gastado ÷ avance. Null si no hay avance. */
export function proyeccionFinal(gastado: number, avance: number | null): number | null {
  if (avance == null || avance <= 0) return null;
  return redondear((gastado * 100) / avance);
}

export type RubroResumen = { id: number; nombre: string; categoria: string; presupuesto: number; gastado: number; cantidad: number; avance: number | null };

export type ResumenObra = {
  presupuesto: number;
  gastado: number;
  disponible: number;
  desvio: Desvio;
  nivel: Nivel;
  sobrecosto: number;
  rubrosExcedidos: number;
  rubrosCerca: number;
};

/**
 * Resumen de la obra: el presupuesto es la suma de los rubros; si todavía no hay rubros con monto,
 * vale el presupuesto total cargado en la obra.
 */
export function resumirObra(presupuestoTotal: number, rubros: Pick<RubroResumen, 'presupuesto' | 'gastado'>[], umbral = 90): ResumenObra {
  const sumaRubros = redondear(rubros.reduce((s, r) => s + r.presupuesto, 0));
  const presupuesto = sumaRubros > 0 ? sumaRubros : presupuestoTotal;
  const gastado = redondear(rubros.reduce((s, r) => s + r.gastado, 0));
  const niveles = rubros.map((r) => nivelDesvio(r.presupuesto, r.gastado, umbral));
  return {
    presupuesto,
    gastado,
    disponible: redondear(presupuesto - gastado),
    desvio: calcularDesvio(presupuesto, gastado),
    nivel: nivelDesvio(presupuesto, gastado, umbral),
    sobrecosto: redondear(rubros.reduce((s, r) => s + Math.max(0, r.gastado - r.presupuesto), 0)),
    rubrosExcedidos: niveles.filter((n) => n === 'sobrecosto').length,
    rubrosCerca: niveles.filter((n) => n === 'cerca').length,
  };
}

/** Avance ponderado de la obra por el presupuesto de cada rubro con avance cargado. */
export function avancePonderado(rubros: Pick<RubroResumen, 'presupuesto' | 'avance'>[]): number | null {
  const con = rubros.filter((r) => r.avance != null && r.presupuesto > 0);
  const base = con.reduce((s, r) => s + r.presupuesto, 0);
  if (!base) return null;
  return Math.round(con.reduce((s, r) => s + r.presupuesto * (r.avance ?? 0), 0) / base);
}
