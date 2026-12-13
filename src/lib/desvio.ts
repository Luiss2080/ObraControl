export type Desvio = { diferencia: number; porcentaje: number; excedido: boolean };

/** Compara lo gastado con lo presupuestado. El porcentaje es lo consumido del presupuesto. */
export function calcularDesvio(presupuesto: number, gastado: number): Desvio {
  const diferencia = gastado - presupuesto;
  const porcentaje = presupuesto > 0 ? Math.round((gastado / presupuesto) * 100) : 0;
  return { diferencia, porcentaje, excedido: diferencia > 0 };
}
