/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/, cabeceras/, decor/, ilustraciones/, bienvenida/, vacios/, categorias/ (rubros), tipos/ y demo/.
 */
import type { ImageSourcePropType } from 'react-native';

import type { CategoriaRubro, TipoObra } from '../lib/obra';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  marcaPdf: require('../../assets/images/marca/pdf-marca.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    obras: require('../../assets/images/vacios/vacio-obras.png'),
    rubros: require('../../assets/images/vacios/vacio-rubros.png'),
    gastos: require('../../assets/images/vacios/vacio-gastos.png'),
    avances: require('../../assets/images/vacios/vacio-avances.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
    reporte: require('../../assets/images/vacios/vacio-reporte.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    proveedores: require('../../assets/images/vacios/vacio-proveedores.png'),
  },
  bienvenida: {
    presupuesto: require('../../assets/images/bienvenida/bienvenida-presupuesto.png'),
    gastos: require('../../assets/images/bienvenida/bienvenida-gastos.png'),
    reporte: require('../../assets/images/bienvenida/bienvenida-reporte.png'),
  },
  ilustraciones: {
    empresa: require('../../assets/images/ilustraciones/bienvenida-empresa.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    pdf: require('../../assets/images/ilustraciones/pdf-reporte.png'),
    avance: require('../../assets/images/ilustraciones/avance-obra.png'),
    comprobante: require('../../assets/images/ilustraciones/comprobante-foto.png'),
  },
} as const;

/** Una ilustración por rubro. */
const CATEGORIAS: Record<CategoriaRubro, ImageSourcePropType> = {
  obra_gruesa: require('../../assets/images/categorias/obra_gruesa.png'),
  albanileria: require('../../assets/images/categorias/albanileria.png'),
  electricidad: require('../../assets/images/categorias/electricidad.png'),
  plomeria: require('../../assets/images/categorias/plomeria.png'),
  carpinteria: require('../../assets/images/categorias/carpinteria.png'),
  pintura: require('../../assets/images/categorias/pintura.png'),
  acabados: require('../../assets/images/categorias/acabados.png'),
  mano_obra: require('../../assets/images/categorias/mano_obra.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export const imagenCategoria = (categoria: string): ImageSourcePropType => CATEGORIAS[categoria as CategoriaRubro] ?? CATEGORIAS.otros;

/** Una ilustración por tipo de obra. */
const TIPOS: Record<TipoObra, ImageSourcePropType> = {
  vivienda: require('../../assets/images/tipos/vivienda.png'),
  remodelacion: require('../../assets/images/tipos/remodelacion.png'),
  comercial: require('../../assets/images/tipos/comercial.png'),
  civil: require('../../assets/images/tipos/civil.png'),
};

export const imagenTipo = (tipo: string): ImageSourcePropType => TIPOS[tipo as TipoObra] ?? TIPOS.vivienda;

/** Fotos de los datos de demostración: la base guarda «demo:<nombre>» y aquí se resuelve la imagen. */
export const FOTOS_DEMO: Record<string, number> = {
  'demo:avance-1': require('../../assets/images/demo/avance-1.png'),
  'demo:avance-2': require('../../assets/images/demo/avance-2.png'),
  'demo:avance-3': require('../../assets/images/demo/avance-3.png'),
  'demo:avance-4': require('../../assets/images/demo/avance-4.png'),
  'demo:comprobante-1': require('../../assets/images/demo/comprobante-1.png'),
  'demo:comprobante-2': require('../../assets/images/demo/comprobante-2.png'),
  'demo:comprobante-3': require('../../assets/images/demo/comprobante-3.png'),
};

/** Fuente para <Image> de una foto guardada (archivo, data URI o foto de demostración). */
export function fuenteFoto(uri: string): ImageSourcePropType {
  return FOTOS_DEMO[uri] ?? { uri };
}

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
