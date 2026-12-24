/** Catálogos y validaciones de obras, rubros, gastos y avances (RB-01, RB-02, RP-03). */
import type { Ionicons } from '@expo/vector-icons';

import { leerMonto, redondear } from './format';
import { MENSAJE_VACIO, validarNombre } from './validacion';

type Icono = keyof typeof Ionicons.glyphMap;

export const ESTADOS_OBRA = [
  { valor: 'en_curso', texto: 'En curso', icono: 'hammer' },
  { valor: 'pausada', texto: 'Pausada', icono: 'pause-circle' },
  { valor: 'terminada', texto: 'Terminada', icono: 'checkmark-done-circle' },
] as const satisfies readonly { valor: string; texto: string; icono: Icono }[];
export type EstadoObra = (typeof ESTADOS_OBRA)[number]['valor'];
export const textoEstadoObra = (v: string) => ESTADOS_OBRA.find((e) => e.valor === v)?.texto ?? 'En curso';

export const TIPOS_OBRA = [
  { valor: 'vivienda', texto: 'Vivienda nueva', icono: 'home' },
  { valor: 'remodelacion', texto: 'Remodelación', icono: 'color-wand' },
  { valor: 'comercial', texto: 'Local comercial', icono: 'storefront' },
  { valor: 'civil', texto: 'Obra civil', icono: 'business' },
] as const satisfies readonly { valor: string; texto: string; icono: Icono }[];
export type TipoObra = (typeof TIPOS_OBRA)[number]['valor'];
export const textoTipoObra = (v: string) => TIPOS_OBRA.find((e) => e.valor === v)?.texto ?? 'Vivienda nueva';

/** Categorías de rubro (cada una con su ilustración en src/ui/imagenes.ts). */
export const CATEGORIAS_RUBRO = [
  { valor: 'obra_gruesa', texto: 'Obra gruesa', icono: 'cube' },
  { valor: 'albanileria', texto: 'Albañilería', icono: 'grid' },
  { valor: 'electricidad', texto: 'Electricidad', icono: 'flash' },
  { valor: 'plomeria', texto: 'Plomería', icono: 'water' },
  { valor: 'carpinteria', texto: 'Carpintería', icono: 'hammer' },
  { valor: 'pintura', texto: 'Pintura', icono: 'color-fill' },
  { valor: 'acabados', texto: 'Acabados', icono: 'sparkles' },
  { valor: 'mano_obra', texto: 'Mano de obra', icono: 'people' },
  { valor: 'otros', texto: 'Otros', icono: 'briefcase' },
] as const satisfies readonly { valor: string; texto: string; icono: Icono }[];
export type CategoriaRubro = (typeof CATEGORIAS_RUBRO)[number]['valor'];
export const textoCategoria = (v: string) => CATEGORIAS_RUBRO.find((c) => c.valor === v)?.texto ?? 'Otros';
export const iconoCategoria = (v: string): Icono => CATEGORIAS_RUBRO.find((c) => c.valor === v)?.icono ?? 'briefcase';

export const MEDIOS = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal' },
  { valor: 'qr', texto: 'Pago con QR', icono: 'qr-code' },
  { valor: 'credito', texto: 'A crédito', icono: 'time' },
] as const satisfies readonly { valor: string; texto: string; icono: Icono }[];
export const textoMedio = (v: string) => MEDIOS.find((m) => m.valor === v)?.texto ?? 'Efectivo';

/** Rubros sugeridos para empezar una obra con un toque (los montos se cargan después). */
export const RUBROS_SUGERIDOS: { nombre: string; categoria: CategoriaRubro }[] = [
  { nombre: 'Obra gruesa', categoria: 'obra_gruesa' },
  { nombre: 'Instalación eléctrica', categoria: 'electricidad' },
  { nombre: 'Instalación sanitaria', categoria: 'plomeria' },
  { nombre: 'Revoques y pisos', categoria: 'albanileria' },
  { nombre: 'Pintura', categoria: 'pintura' },
  { nombre: 'Mano de obra', categoria: 'mano_obra' },
];

type Error<C extends string> = { ok: false; campo: C; error: string };

/** Monto mayor o igual a cero (RB-02); `cero` permite 0 (presupuesto aún sin definir). */
export function leerImporte(texto: string, { cero = false, maximo = 50_000_000 } = {}): { valor: number } | { error: string } {
  if (!texto.trim()) return { error: MENSAJE_VACIO };
  const n = leerMonto(texto);
  if (!Number.isFinite(n)) return { error: 'Escribe un número, por ejemplo 1250,50' };
  if (n < 0) return { error: 'El monto no puede ser negativo' };
  if (!cero && n === 0) return { error: 'El monto tiene que ser mayor a cero' };
  if (n > maximo) return { error: 'El monto es demasiado grande' };
  return { valor: redondear(n) };
}

export type DatosObra = { nombre: string; presupuesto: string; fecha: string; fechaFin: string | null; cliente: string; umbral: string };

export function validarObra(d: DatosObra): { ok: true; presupuesto: number; umbral: number } | Error<'nombre' | 'presupuesto' | 'fecha' | 'fechaFin' | 'umbral'> {
  const nombre = validarNombre(d.nombre, { minimo: 3, maximo: 80 });
  if (nombre) return { ok: false, campo: 'nombre', error: nombre };
  const p = leerImporte(d.presupuesto, { cero: true });
  if ('error' in p) return { ok: false, campo: 'presupuesto', error: p.error };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha)) return { ok: false, campo: 'fecha', error: 'Elige la fecha de inicio' };
  if (d.fechaFin && d.fechaFin < d.fecha) return { ok: false, campo: 'fechaFin', error: 'La entrega no puede ser antes del inicio' };
  const u = Number(d.umbral.replace(',', '.'));
  if (!Number.isFinite(u) || u < 50 || u > 100) return { ok: false, campo: 'umbral', error: 'Usa un valor entre 50 y 100 %' };
  return { ok: true, presupuesto: p.valor, umbral: Math.round(u) };
}

export function validarRubro(nombre: string, presupuesto: string, existentes: string[] = []): { ok: true; presupuesto: number } | Error<'nombre' | 'presupuesto'> {
  const e = validarNombre(nombre, { minimo: 2, maximo: 60 });
  if (e) return { ok: false, campo: 'nombre', error: e };
  if (existentes.some((x) => x.trim().toLowerCase() === nombre.trim().toLowerCase())) return { ok: false, campo: 'nombre', error: 'Ya hay un rubro con ese nombre en esta obra' };
  const p = leerImporte(presupuesto, { cero: true });
  if ('error' in p) return { ok: false, campo: 'presupuesto', error: p.error };
  return { ok: true, presupuesto: p.valor };
}

export type DatosGasto = { rubroId: number | null; descripcion: string; monto: string; fecha: string; hoy: string };

export function validarGasto(d: DatosGasto): { ok: true; monto: number } | Error<'rubro' | 'descripcion' | 'monto' | 'fecha'> {
  if (!d.rubroId) return { ok: false, campo: 'rubro', error: 'Elige el rubro del gasto' };
  const e = validarNombre(d.descripcion, { minimo: 3, maximo: 120 });
  if (e) return { ok: false, campo: 'descripcion', error: e };
  const m = leerImporte(d.monto);
  if ('error' in m) return { ok: false, campo: 'monto', error: m.error };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha)) return { ok: false, campo: 'fecha', error: 'Elige la fecha del gasto' };
  if (d.fecha > d.hoy) return { ok: false, campo: 'fecha', error: 'El gasto no puede tener fecha futura' };
  return { ok: true, monto: m.valor };
}

export const MENSAJE_PORCENTAJE = 'El porcentaje va de 0 a 100';

/** RP-03: el porcentaje va de 0 a 100 (admite decimales con coma). */
export function validarPorcentaje(texto: string): { valor: number } | { error: string } {
  if (!texto.trim()) return { error: MENSAJE_VACIO };
  const n = Number(texto.trim().replace(',', '.'));
  if (!Number.isFinite(n) || n < 0 || n > 100) return { error: MENSAJE_PORCENTAJE };
  return { valor: Math.round(n * 10) / 10 };
}

export function validarAvance(porcentaje: string, nota: string): { ok: true; porcentaje: number } | Error<'porcentaje' | 'nota'> {
  const p = validarPorcentaje(porcentaje);
  if ('error' in p) return { ok: false, campo: 'porcentaje', error: p.error };
  if (!nota.trim()) return { ok: false, campo: 'nota', error: 'Cuenta qué se hizo (una línea alcanza)' };
  if (nota.trim().length > 500) return { ok: false, campo: 'nota', error: 'Usa como máximo 500 caracteres' };
  return { ok: true, porcentaje: p.valor };
}
