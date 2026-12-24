import { generarAvisos, type ObraAviso } from '../avisos';
import { gastoAdelantado, nivelDesvio, proyeccionFinal } from '../desvio';
import { validarGasto, validarPorcentaje, validarRubro } from '../obra';
import { semanaDe } from '../reporte';

describe('desvío', () => {
  it('niveles según el umbral', () => {
    expect(nivelDesvio(1000, 500)).toBe('ok');
    expect(nivelDesvio(1000, 900)).toBe('cerca');
    expect(nivelDesvio(1000, 1001)).toBe('sobrecosto');
    expect(nivelDesvio(1000, 850, 80)).toBe('cerca');
  });
  it('gasto adelantado al avance y proyección', () => {
    expect(gastoAdelantado(1000, 700, 40)).toBe(true);
    expect(gastoAdelantado(1000, 450, 40)).toBe(false);
    expect(proyeccionFinal(500, 25)).toBe(2000);
    expect(proyeccionFinal(500, null)).toBeNull();
  });
});

describe('validaciones', () => {
  it('RP-03: el porcentaje va de 0 a 100', () => {
    expect(validarPorcentaje('101')).toEqual({ error: 'El porcentaje va de 0 a 100' });
    expect(validarPorcentaje('-1')).toEqual({ error: 'El porcentaje va de 0 a 100' });
    expect(validarPorcentaje('45,5')).toEqual({ valor: 45.5 });
  });
  it('gasto: rubro, monto y fecha no futura', () => {
    expect(validarGasto({ rubroId: null, descripcion: 'x', monto: '10', fecha: '2026-12-01', hoy: '2026-12-24' })).toMatchObject({ ok: false, campo: 'rubro' });
    expect(validarGasto({ rubroId: 1, descripcion: 'Cemento', monto: '0', fecha: '2026-12-01', hoy: '2026-12-24' })).toMatchObject({ ok: false, campo: 'monto' });
    expect(validarGasto({ rubroId: 1, descripcion: 'Cemento', monto: '10', fecha: '2026-12-30', hoy: '2026-12-24' })).toMatchObject({ ok: false, campo: 'fecha' });
    expect(validarGasto({ rubroId: 1, descripcion: 'Cemento', monto: '1.250,50', fecha: '2026-12-01', hoy: '2026-12-24' })).toEqual({ ok: true, monto: 1250.5 });
  });
  it('rubro sin nombres repetidos', () => {
    expect(validarRubro('Pintura', '100', ['pintura'])).toMatchObject({ ok: false, campo: 'nombre' });
  });
});

describe('semana y avisos', () => {
  it('la semana va de lunes a domingo', () => {
    expect(semanaDe('2026-12-24')).toEqual({ desde: '2026-12-21', hasta: '2026-12-27' });
  });
  it('avisa sobrecosto siempre y respeta las preferencias', () => {
    const obra: ObraAviso = { id: 1, nombre: 'Casa', estado: 'en_curso', umbral: 90, presupuesto: 2000, gastado: 2050, avance: 50, fecha_inicio: '2026-11-01', fecha_fin: null, ultimo_avance: '2026-12-22', rubros: [
      { id: 1, nombre: 'Obra gruesa', presupuesto: 1000, gastado: 1100, avance: 80 },
      { id: 2, nombre: 'Pintura', presupuesto: 1000, gastado: 950, avance: 90 },
    ] } as ObraAviso;
    const todos = generarAvisos([obra], '2026-12-24', { avisarCerca: true, avisarSinAvance: true, avisarPlazo: true }).map((a) => a.tipo);
    expect(todos).toContain('sobrecosto');
    expect(todos).toContain('cerca');
    const sinCerca = generarAvisos([obra], '2026-12-24', { avisarCerca: false, avisarSinAvance: true, avisarPlazo: true }).map((a) => a.tipo);
    expect(sinCerca).not.toContain('cerca');
  });
});
