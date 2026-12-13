import { calcularDesvio } from '../desvio';

describe('calcularDesvio', () => {
  it('marca excedido cuando el gasto supera el presupuesto', () => {
    expect(calcularDesvio(1000, 1200)).toEqual({ diferencia: 200, porcentaje: 120, excedido: true });
  });

  it('no divide entre cero', () => {
    expect(calcularDesvio(0, 50).porcentaje).toBe(0);
  });
});
