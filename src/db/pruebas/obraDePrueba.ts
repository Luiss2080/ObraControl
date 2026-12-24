/** Datos mínimos para las pruebas de base: una obra con un rubro. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { guardarObra } from '../obras';
import { crearRubro } from '../rubros';

export async function obraDePrueba(db: SQLiteDatabase, presupuestoRubro = 1000) {
  const obraId = await guardarObra(db, { nombre: 'Casa de prueba', presupuesto: 0, fecha: '2026-12-01', fechaFin: null, cliente: 'Cliente', telefono: null, direccion: null, tipo: 'vivienda', umbral: 90, nota: null });
  const rubroId = await crearRubro(db, obraId, 'Obra gruesa', presupuestoRubro, 'obra_gruesa');
  return { obraId, rubroId };
}
