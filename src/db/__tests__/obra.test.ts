import { borrarAvance, guardarAvance, listarAvances } from '../avances';
import { borrarGasto, guardarGasto, listarGastos } from '../gastos';
import { borrarObra, obtenerObra } from '../obras';
import { baseEnMemoria } from '../pruebas/memoria';
import { datosReporte, filasCsv } from '../reportes';
import { obtenerRubro } from '../rubros';
import { csvGastos, MENSAJE_SIN_AVANCES, sumaCsv } from '../../lib/reporte';
import { obraDePrueba } from '../pruebas/obraDePrueba';

const gasto = (rubroId: number, monto: number, comprobante: string | null = null, fecha = '2026-12-15') => ({ rubroId, descripcion: `Gasto ${monto}`, monto, fecha, proveedor: 'Corralón', medio: 'efectivo', cantidad: null, comprobante, autor: null });

describe('obra, gastos y desvío', () => {
  it('RP-01: editar un gasto recalcula el desvío del rubro', async () => {
    const db = baseEnMemoria();
    const { rubroId } = await obraDePrueba(db, 1000);
    const { id } = await guardarGasto(db, gasto(rubroId, 600));
    expect((await obtenerRubro(db, rubroId))?.gastado).toBe(600);
    await guardarGasto(db, gasto(rubroId, 1200), id);
    const r = await obtenerRubro(db, rubroId);
    expect(r?.gastado).toBe(1200);
    expect(r?.cantidad).toBe(1);
  });

  it('RP-02: borrar el gasto devuelve su foto para borrarla; al reemplazarla devuelve la anterior', async () => {
    const db = baseEnMemoria();
    const { rubroId } = await obraDePrueba(db);
    const { id } = await guardarGasto(db, gasto(rubroId, 100, 'file:///uno.jpg'));
    expect((await guardarGasto(db, gasto(rubroId, 100, 'file:///dos.jpg'), id)).fotoAnterior).toBe('file:///uno.jpg');
    expect(await borrarGasto(db, id)).toBe('file:///dos.jpg');
    expect(await listarGastos(db)).toHaveLength(0);
  });

  it('borrar la obra devuelve todas sus fotos y borra en cascada', async () => {
    const db = baseEnMemoria();
    const { obraId, rubroId } = await obraDePrueba(db);
    await guardarGasto(db, gasto(rubroId, 100, 'file:///c.jpg'));
    const av = await guardarAvance(db, { obraId, rubroId: null, fecha: '2026-12-15', porcentaje: 20, nota: '', fotos: ['file:///a1.jpg', 'file:///a2.jpg'], autor: null });
    expect((await listarAvances(db, obraId))[0].fotos).toEqual(['file:///a1.jpg', 'file:///a2.jpg']);
    expect((await borrarAvance(db, av)).sort()).toEqual(['file:///a1.jpg', 'file:///a2.jpg']);
    expect(await borrarObra(db, obraId)).toEqual(['file:///c.jpg']);
    expect(await obtenerObra(db, obraId)).toBeNull();
  });

  it('RP-04: el reporte de una semana sin avances lo dice', async () => {
    const db = baseEnMemoria();
    const { obraId, rubroId } = await obraDePrueba(db, 1000);
    await guardarGasto(db, gasto(rubroId, 950));
    const d = await datosReporte(db, obraId, '2026-12-14', '2026-12-20');
    expect(d?.reporte.sinAvances).toBe(true);
    expect(d?.reporte.nivel).toBe('cerca');
    expect(MENSAJE_SIN_AVANCES).toBe('Sin avances registrados en la semana.');
  });

  it('RP-05: el CSV suma igual que los gastos registrados', async () => {
    const db = baseEnMemoria();
    const { obraId, rubroId } = await obraDePrueba(db);
    for (const m of [120.5, 80.25, 1000]) await guardarGasto(db, gasto(rubroId, m));
    expect(sumaCsv(csvGastos(await filasCsv(db, obraId)))).toBeCloseTo(1200.75, 2);
  });
});
