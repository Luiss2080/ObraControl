import type { SQLiteDatabase } from 'expo-sqlite';

import { OBRAS_DEMO, TIENDAS_DEMO } from '../lib/demo';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { guardarNegocio } from './negocio';

/** Fotos de demostración (se resuelven a imágenes del paquete en src/ui/imagenes.ts). */
export const FOTOS_DEMO = ['demo:avance-1', 'demo:avance-2', 'demo:avance-3', 'demo:avance-4'];
export const COMPROBANTES_DEMO = ['demo:comprobante-1', 'demo:comprobante-2', 'demo:comprobante-3'];

/**
 * Siembra la empresa de demostración: 4 obras (en curso, pausada y terminada), rubros con sobrecosto
 * y cerca del límite, gastos con comprobante y avances con fotos. Las fechas se calculan desde hoy.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy: string = hoyISO()): Promise<void> {
  const ya = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM obras');
  if ((ya?.n ?? 0) > 0) return;
  let foto = 0;
  let comprobante = 0;

  await db.withTransactionAsync(async () => {
    await guardarNegocio(db, {
      nombre: TIENDAS_DEMO.demo,
      telefono: '+591 71234500',
      direccion: 'Av. Cristo Redentor 1450, Santa Cruz',
      condiciones: null,
      logo: null,
      vigencia: 7,
    });

    for (const o of OBRAS_DEMO) {
      const inicio = sumarDias(hoy, -o.empezo);
      const res = await db.runAsync(
        'INSERT INTO obras (nombre, presupuesto_total, fecha_inicio, fecha_fin, cliente, telefono_cliente, direccion, estado, tipo, umbral, nota, favorita, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        o.nombre, o.rubros.reduce((s, r) => s + r[1], 0), inicio, sumarDias(inicio, o.dura), o.cliente, o.telefono, o.direccion, o.estado, o.tipo, o.umbral, o.nota ?? null, o.favorita ? 1 : 0, `${inicio}T09:00:00.000Z`,
      );
      const obraId = res.lastInsertRowId;
      const rubros: number[] = [];
      for (const [orden, [nombre, presupuesto, categoria]] of o.rubros.entries()) {
        rubros.push((await db.runAsync('INSERT INTO rubros (obra_id, nombre, presupuesto, categoria, orden) VALUES (?, ?, ?, ?, ?)', obraId, nombre, presupuesto, categoria, orden)).lastInsertRowId);
      }
      for (const [i, [rubro, dias, descripcion, monto, proveedor, medio, cantidad]] of o.gastos.entries()) {
        // Dos de cada tres gastos llevan la foto del comprobante.
        const uri = i % 3 !== 2 ? COMPROBANTES_DEMO[comprobante++ % COMPROBANTES_DEMO.length] : null;
        const fecha = sumarDias(hoy, -dias);
        await db.runAsync(
          'INSERT INTO gastos (rubro_id, descripcion, monto, fecha, proveedor, medio, cantidad, comprobante_uri, registrado_por, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          rubros[rubro], descripcion, monto, fecha, proveedor, medio, cantidad, uri, i % 2 ? 'Mario Quispe' : 'Ingrid Mendoza', `${fecha}T18:00:00.000Z`,
        );
      }
      for (const [rubro, dias, porcentaje, nota, fotos] of o.avances) {
        const fecha = sumarDias(hoy, -dias);
        const a = await db.runAsync(
          'INSERT INTO avances (obra_id, rubro_id, fecha, porcentaje, nota, registrado_por) VALUES (?, ?, ?, ?, ?, ?)',
          obraId, rubro == null ? null : rubros[rubro], fecha, porcentaje, nota, 'Mario Quispe',
        );
        for (let f = 0; f < fotos; f++) await db.runAsync('INSERT INTO fotos (avance_id, uri, fecha) VALUES (?, ?, ?)', a.lastInsertRowId, FOTOS_DEMO[foto++ % FOTOS_DEMO.length], fecha);
      }
    }
  });
}
