import type { SQLiteDatabase } from 'expo-sqlite';

import { CUENTAS_DEMO, TIENDAS_DEMO } from '../lib/demo';
import { buscarUsuario, crearUsuario } from './cuentas';
import { sembrarDemo } from './demo';
import { migrarBaseDeDatos, migrarCuentas } from './index';
import { guardarNombreNegocio } from './negocio';

/** Prepara la base de cuentas al abrir la app: migra y, en desarrollo, crea las cuentas de demostración. */
export async function prepararCuentas(db: SQLiteDatabase): Promise<void> {
  await migrarCuentas(db);
  if (__DEV__) {
    for (const c of CUENTAS_DEMO) {
      if (!(await buscarUsuario(db, c.usuario))) await crearUsuario(db, c);
    }
  }
}

/**
 * Prepara la base de una empresa: migra, guarda el nombre de una empresa recién registrada y
 * siembra la de demostración.
 */
export async function prepararTienda(db: SQLiteDatabase, tienda: string, nombreNuevo?: string | null): Promise<void> {
  await migrarBaseDeDatos(db);
  if (tienda === 'demo' && __DEV__) await sembrarDemo(db);
  const tiene = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM negocio');
  if (!tiene?.n) {
    const nombre = nombreNuevo?.trim() || TIENDAS_DEMO[tienda];
    if (nombre) await guardarNombreNegocio(db, nombre);
  }
}
