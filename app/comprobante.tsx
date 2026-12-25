import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '../src/components/Texto';
import { useDiseno } from '../src/ui/diseno';
import { fuenteFoto } from '../src/ui/imagenes';
import { volver } from '../src/lib/navegacion';

/** Visor de una foto (comprobante o avance) a pantalla completa, con zoom al doble. */
export default function Visor() {
  const { uri, titulo } = useLocalSearchParams<{ uri: string; titulo?: string }>();
  const { ancho, alto } = useDiseno();
  const { top, bottom } = useSafeAreaInsets();
  const [zoom, setZoom] = useState(false);
  const escala = zoom ? 2 : 1;
  const w = ancho * escala;
  const h = (alto - top - bottom - 72) * escala;

  return (
    <View className="flex-1 bg-black" style={{ paddingTop: top, paddingBottom: bottom }}>
      <View className="h-[64px] flex-row items-center gap-m px-l">
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={() => volver()} className="h-11 w-11 items-center justify-center rounded-pildora bg-white/15">
          <Ionicons name="close" size={24} color="#FFFFFF" />
        </Pressable>
        <Text className="flex-1 font-extra text-[16px] text-white" numberOfLines={1}>
          {titulo ? titulo.charAt(0).toUpperCase() + titulo.slice(1) : 'Foto'}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={zoom ? 'Ver completa' : 'Ampliar al doble'}
          onPress={() => setZoom((z) => !z)}
          className="h-11 w-11 items-center justify-center rounded-pildora bg-white/15"
        >
          <Ionicons name={zoom ? 'contract' : 'expand'} size={22} color="#FFFFFF" />
        </Pressable>
      </View>
      {uri ? (
        <ScrollView horizontal={zoom} contentContainerStyle={{ alignItems: 'center', justifyContent: 'center' }} maximumZoomScale={4} minimumZoomScale={1}>
          <ScrollView contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', minHeight: h }}>
            <Pressable onPress={() => setZoom((z) => !z)} accessibilityLabel={titulo ?? 'Foto'} accessibilityHint="Toca para ampliar o reducir">
              {/* Image en web necesita medidas en style. */}
              <Image source={fuenteFoto(uri)} style={{ width: w, height: h }} resizeMode="contain" accessibilityIgnoresInvertColors />
            </Pressable>
          </ScrollView>
        </ScrollView>
      ) : (
        <View className="flex-1 items-center justify-center">
          <Text className="text-white">No se encontró la foto.</Text>
        </View>
      )}
    </View>
  );
}
