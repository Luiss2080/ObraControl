/** Cuentas y obras de demostración (ficticias, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { CategoriaRubro, TipoObra } from './obra';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  tienda: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'obra123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'ingrid', clave: CLAVE_DEMO, nombre: 'Ingrid Mendoza', rol: 'responsable', tienda: 'demo', etiqueta: 'Ingrid', detalle: 'Responsable', icono: 'construct' },
  { usuario: 'mario', clave: CLAVE_DEMO, nombre: 'Mario Quispe', rol: 'capataz', tienda: 'demo', etiqueta: 'Mario', detalle: 'Capataz', icono: 'person' },
  { usuario: 'sofia', clave: CLAVE_DEMO, nombre: 'Sofía Arteaga', rol: 'responsable', tienda: 'vacia', etiqueta: 'Sofía', detalle: 'Sin obras', icono: 'sparkles' },
];

/** Nombre de cada empresa de demostración. */
export const TIENDAS_DEMO: Record<string, string> = { demo: 'Construcciones Horizonte', vacia: 'Arteaga Arquitectura' };

/** [rubro, presupuesto, categoría] */
type RubroDemo = [string, number, CategoriaRubro];
/** [rubro (índice), hace días, descripción, monto, proveedor, medio, cantidad] */
type GastoDemo = [number, number, string, number, string | null, string, string | null];
/** [rubro (índice) o null = obra entera, hace días, porcentaje, nota, fotos] */
type AvanceDemo = [number | null, number, number, string, number];

export type ObraDemo = {
  nombre: string;
  cliente: string;
  telefono: string;
  direccion: string;
  tipo: TipoObra;
  estado: 'en_curso' | 'pausada' | 'terminada';
  empezo: number;
  dura: number;
  umbral: number;
  favorita?: boolean;
  nota?: string;
  rubros: RubroDemo[];
  gastos: GastoDemo[];
  avances: AvanceDemo[];
};

const FERRETERIA = 'Ferretería El Constructor';
const CORRALON = 'Corralón Los Pinos';
const ELECTRICA = 'Eléctrica Central';
const SANITARIOS = 'Sanitarios del Sur';

export const OBRAS_DEMO: ObraDemo[] = [
  {
    nombre: 'Casa Vargas, dos plantas',
    cliente: 'Familia Vargas Rojas',
    telefono: '+591 71234567',
    direccion: 'Barrio Las Palmas, calle 4 n.º 210',
    tipo: 'vivienda',
    estado: 'en_curso',
    empezo: 62,
    dura: 120,
    umbral: 90,
    favorita: true,
    nota: 'El cliente pide el reporte los viernes por la tarde.',
    rubros: [
      ['Obra gruesa', 98000, 'obra_gruesa'],
      ['Instalación eléctrica', 21000, 'electricidad'],
      ['Instalación sanitaria', 18500, 'plomeria'],
      ['Revoques y pisos', 32000, 'albanileria'],
      ['Carpintería', 24000, 'carpinteria'],
      ['Mano de obra', 56000, 'mano_obra'],
    ],
    gastos: [
      [0, 60, 'Cemento 120 bolsas', 7440, CORRALON, 'transferencia', '120 bolsas'],
      [0, 58, 'Fierro de construcción 8 y 10 mm', 18600, FERRETERIA, 'transferencia', '1,4 t'],
      [0, 55, 'Ladrillo 6 huecos', 16800, CORRALON, 'transferencia', '12.000 u'],
      [0, 47, 'Arena y grava, 6 volquetadas', 9600, CORRALON, 'efectivo', '6 viajes'],
      [0, 39, 'Vaciado de losa: hormigón premezclado', 31400, 'Hormigones del Valle', 'transferencia', '22 m³'],
      [0, 30, 'Encofrado: alquiler de puntales', 6200, FERRETERIA, 'efectivo', null],
      [0, 19, 'Cemento 60 bolsas', 3720, CORRALON, 'qr', '60 bolsas'],
      [0, 9, 'Ladrillo para muros de planta alta', 8900, CORRALON, 'transferencia', '6.000 u'],
      [1, 24, 'Cable 2,5 y 4 mm', 4850, ELECTRICA, 'qr', '6 rollos'],
      [1, 22, 'Tubería corrugada y cajas', 1980, ELECTRICA, 'efectivo', null],
      [1, 6, 'Tablero y térmicos', 3150, ELECTRICA, 'qr', null],
      [2, 28, 'Tubería PVC sanitaria', 3900, SANITARIOS, 'efectivo', null],
      [2, 26, 'Cámaras de inspección', 2600, SANITARIOS, 'efectivo', '3 u'],
      [2, 4, 'Tanque de agua 1.000 L', 1850, SANITARIOS, 'transferencia', null],
      [5, 56, 'Quincena 1: cuadrilla de 5', 9800, 'Cuadrilla Mario Quispe', 'efectivo', null],
      [5, 42, 'Quincena 2: cuadrilla de 5', 9800, 'Cuadrilla Mario Quispe', 'efectivo', null],
      [5, 28, 'Quincena 3: cuadrilla de 6', 11400, 'Cuadrilla Mario Quispe', 'efectivo', null],
      [5, 14, 'Quincena 4: cuadrilla de 6', 11400, 'Cuadrilla Mario Quispe', 'efectivo', null],
      [5, 0, 'Quincena 5: cuadrilla de 6', 11400, 'Cuadrilla Mario Quispe', 'efectivo', null],
    ],
    avances: [
      [null, 56, 10, 'Excavación y cimientos terminados.', 1],
      [null, 42, 22, 'Columnas de planta baja y muros hasta la viga.', 2],
      [null, 35, 34, 'Vaciado de losa de entrepiso.', 2],
      [0, 34, 55, 'Losa lista, empieza la planta alta.', 1],
      [null, 21, 41, 'Muros de planta alta al 60 %.', 1],
      [1, 20, 30, 'Cañerías empotradas en planta baja.', 0],
      [null, 3, 48, 'Muros de planta alta terminados, empieza el techo.', 2],
      [0, 3, 82, 'Falta solo el techo.', 1],
    ],
  },
  {
    nombre: 'Remodelación cocina Suárez',
    cliente: 'Patricia Suárez',
    telefono: '+591 76543210',
    direccion: 'Av. Busch, edificio Torre Norte, dpto. 5B',
    tipo: 'remodelacion',
    estado: 'en_curso',
    empezo: 18,
    dura: 30,
    umbral: 85,
    rubros: [
      ['Demolición y retiro', 2500, 'obra_gruesa'],
      ['Cerámica y revestimientos', 9800, 'acabados'],
      ['Muebles de cocina', 14500, 'carpinteria'],
      ['Plomería', 3200, 'plomeria'],
      ['Pintura', 1600, 'pintura'],
    ],
    gastos: [
      [0, 17, 'Retiro de escombros, 2 volquetas', 1400, 'Fletes Rápidos', 'efectivo', null],
      [0, 16, 'Jornales de demolición', 1500, 'Cuadrilla Mario Quispe', 'efectivo', null],
      [1, 12, 'Porcelanato 60 x 60', 7600, 'Cerámicas del Oriente', 'transferencia', '38 m²'],
      [1, 11, 'Pegamento y pastina', 1350, FERRETERIA, 'qr', null],
      [1, 5, 'Zócalos y esquineros', 980, 'Cerámicas del Oriente', 'qr', null],
      [3, 9, 'Grifería y sifones', 1890, SANITARIOS, 'efectivo', null],
      [2, 2, 'Anticipo de muebles (50 %)', 7250, 'Carpintería San José', 'transferencia', null],
    ],
    avances: [
      [null, 15, 20, 'Demolición lista y escombros retirados.', 1],
      [null, 8, 45, 'Piso colocado, falta revestimiento de pared.', 2],
    ],
  },
  {
    nombre: 'Local comercial Mercado Norte',
    cliente: 'Inversiones Delta S.R.L.',
    telefono: '+591 33445566',
    direccion: 'Calle Mercado Norte n.º 88',
    tipo: 'comercial',
    estado: 'pausada',
    empezo: 75,
    dura: 90,
    umbral: 90,
    nota: 'Pausada a pedido del cliente hasta que llegue la vidriería.',
    rubros: [
      ['Estructura metálica', 42000, 'obra_gruesa'],
      ['Electricidad', 12000, 'electricidad'],
      ['Pintura y acabados', 8000, 'pintura'],
    ],
    gastos: [
      [0, 70, 'Perfiles y vigas metálicas', 26800, 'Metales Andinos', 'transferencia', null],
      [0, 60, 'Soldadura y montaje', 9200, 'Taller Hermanos Cruz', 'transferencia', null],
      [1, 50, 'Cableado y luminarias', 6400, ELECTRICA, 'qr', null],
    ],
    avances: [[null, 48, 55, 'Estructura montada; se pausa la obra.', 1]],
  },
  {
    nombre: 'Muro perimetral Quinta Los Álamos',
    cliente: 'Roberto Antezana',
    telefono: '+591 70011223',
    direccion: 'Km 9 carretera al Norte',
    tipo: 'civil',
    estado: 'terminada',
    empezo: 120,
    dura: 45,
    umbral: 90,
    rubros: [
      ['Cimientos y columnas', 18000, 'obra_gruesa'],
      ['Muro de ladrillo', 22000, 'albanileria'],
      ['Mano de obra', 15000, 'mano_obra'],
    ],
    gastos: [
      [0, 118, 'Cemento, fierro y piedra', 17200, CORRALON, 'transferencia', null],
      [1, 100, 'Ladrillo gambote', 19800, CORRALON, 'transferencia', null],
      [1, 90, 'Revoque y estuco', 2900, FERRETERIA, 'efectivo', null],
      [2, 105, 'Cuadrilla, mes 1', 7400, 'Cuadrilla Mario Quispe', 'efectivo', null],
      [2, 80, 'Cuadrilla, mes 2', 7200, 'Cuadrilla Mario Quispe', 'efectivo', null],
    ],
    avances: [
      [null, 100, 40, 'Cimientos y columnas listos.', 1],
      [null, 78, 100, 'Muro terminado y entregado.', 1],
    ],
  },
];

/** Generador pseudoaleatorio con semilla (los datos de demostración salen siempre iguales). */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
