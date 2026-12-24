/** Piezas de obra reutilizables: barra de consumo, insignia de nivel y miniatura de foto. */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, View } from 'react-native';

import type { Nivel } from '../../lib/desvio';
import { fuenteFoto } from '../../ui/imagenes';
import { usePaleta, type Paleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';
import { useProgreso } from '../ui/useProgreso';

export const colorNivel = (pal: Paleta, n: Nivel) => (n === 'sobrecosto' ? pal.peligro : n === 'cerca' ? pal.aviso : pal.exito);

const INSIGNIA: Record<Nivel, { texto: string; tono: 'exito' | 'aviso' | 'peligro'; icono: keyof typeof Ionicons.glyphMap }> = {
  ok: { texto: 'En presupuesto', tono: 'exito', icono: 'checkmark-circle' },
  cerca: { texto: 'Cerca del límite', tono: 'aviso', icono: 'warning' },
  sobrecosto: { texto: 'Sobrecosto', tono: 'peligro', icono: 'alert-circle' },
};

export function InsigniaNivel({ nivel }: { nivel: Nivel }) {
  const i = INSIGNIA[nivel];
  return <Insignia texto={i.texto} tono={i.tono} icono={i.icono} />;
}

/**
 * Barra de lo consumido del presupuesto (crece al aparecer). Si se pasa del 100 %, el exceso se ve en
 * rojo al final. La marca vertical muestra el avance físico, para comparar gasto contra avance.
 */
export function BarraConsumo({ presupuesto, gastado, nivel, avance, alto = 10 }: { presupuesto: number; gastado: number; nivel: Nivel; avance?: number | null; alto?: number }) {
  const pal = usePaleta();
  const p = useProgreso(800, `${presupuesto}-${gastado}`);
  const fraccion = presupuesto > 0 ? gastado / presupuesto : gastado > 0 ? 1 : 0;
  const lleno = Math.min(1, fraccion) / Math.max(1, fraccion);
  const exceso = fraccion > 1 ? 1 - lleno : 0;
  const etiqueta = `${Math.round(fraccion * 100)} % del presupuesto usado${avance != null ? `, avance ${avance} %` : ''}`;
  return (
    <View accessible accessibilityLabel={etiqueta} accessibilityRole="progressbar">
      <View className="flex-row overflow-hidden rounded-pildora bg-fondo" style={{ height: alto }}>
        <View className="h-full" style={{ width: `${lleno * 100 * p}%`, backgroundColor: colorNivel(pal, nivel === 'sobrecosto' ? 'cerca' : nivel) }} />
        {exceso ? <View className="h-full" style={{ width: `${exceso * 100 * p}%`, backgroundColor: pal.peligro }} /> : null}
      </View>
      {avance != null ? (
        <View className="absolute -top-[3px] w-[3px] rounded-pildora bg-tinta" style={{ left: `${Math.min(100, Math.max(0, avance)) / Math.max(1, fraccion)}%`, height: alto + 6 }} />
      ) : null}
    </View>
  );
}

/** Miniatura de una foto (comprobante o avance) que se amplía al tocarla. */
export function Miniatura({ uri, tamano = 56, titulo }: { uri: string; tamano?: number; titulo: string }) {
  return (
    <Pulsa accessibilityLabel={`Ampliar ${titulo}`} onPress={() => router.push({ pathname: '/comprobante', params: { uri, titulo } })} className="overflow-hidden rounded-icono bg-fondo">
      {/* Image en web necesita medidas en style. */}
      <Image source={fuenteFoto(uri)} style={{ width: tamano, height: tamano }} resizeMode="cover" accessibilityIgnoresInvertColors />
    </Pulsa>
  );
}

/** Dato chico en dos líneas (etiqueta y valor), para los resúmenes de obra y rubro. */
export function Dato({ etiqueta, valor, color }: { etiqueta: string; valor: string; color?: string }) {
  return (
    <View className="flex-1" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Text className="text-[12px] text-gris" numberOfLines={1}>
        {etiqueta}
      </Text>
      <Text className="font-extra text-[15.5px] text-tinta" style={color ? { color } : undefined} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
    </View>
  );
}
