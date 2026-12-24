import { crearRespaldo, leerRespaldo, MENSAJE_ARCHIVO_INVALIDO, restaurarRespaldo, resumenRespaldo } from '../../lib/respaldo';
import { guardarAvance } from '../avances';
import { guardarGasto, listarGastos } from '../gastos';
import { listarObras } from '../obras';
import { baseEnMemoria } from '../pruebas/memoria';
import { obraDePrueba } from '../pruebas/obraDePrueba';

describe('respaldo y restauración', () => {
  it('lo respaldado vuelve igual en una base limpia', async () => {
    const db = baseEnMemoria();
    const { obraId, rubroId } = await obraDePrueba(db);
    await guardarGasto(db, { rubroId, descripcion: 'Cemento', monto: 300, fecha: '2026-12-20', proveedor: 'Corralón', medio: 'efectivo', cantidad: null, comprobante: null, autor: 'ingrid' });
    await guardarAvance(db, { obraId, rubroId: null, fecha: '2026-12-20', porcentaje: 30, nota: 'Losa', fotos: ['file:///a.jpg'], autor: null });

    const r = leerRespaldo(JSON.stringify(await crearRespaldo(db, 'demo')));
    expect(resumenRespaldo(r)).toEqual({ obras: 1, rubros: 1, gastos: 1, avances: 1 });

    const limpia = baseEnMemoria();
    await restaurarRespaldo(limpia, r);
    expect((await listarObras(limpia)).map((o) => o.nombre)).toEqual(['Casa de prueba']);
    expect((await listarGastos(limpia)).map((g) => g.descripcion)).toEqual(['Cemento']);
  });

  it('rechaza archivos que no son respaldos', () => {
    expect(() => leerRespaldo('no es json')).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo(JSON.stringify({ formato: 'otra-app', tablas: {} }))).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo(JSON.stringify({ formato: 'obracontrol-respaldo', version: 99, tablas: {} }))).toThrow(/versión más nueva/);
  });
});
