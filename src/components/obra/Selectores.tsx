/** Selectores de obra y rubro (con su ilustración) y bloque de fotos con cámara o galería. */
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, ScrollView, View } from 'react-native';

import type { ObraConTotales } from '../../db/obras';
import type { Rubro } from '../../db/rubros';
import { calcularDesvio } from '../../lib/desvio';
import { elegirFotos, PermisoNegado, tomarFoto } from '../../lib/fotos';
import { imagenCategoria, imagenTipo } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { TextoError } from '../TextoError';
import { BotonDegradado, useDialogos } from '../ui';
import { Miniatura } from './Piezas';

function Tarjeta({ elegida, etiqueta, imagen, titulo, detalle, onPress }: { elegida: boolean; etiqueta: string; imagen: number | object; titulo: string; detalle: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: elegida }}
      accessibilityLabel={etiqueta}
      onPress={onPress}
      className={`w-[150px] gap-[4px] rounded-boton border-2 p-s ${elegida ? 'border-marca bg-marca-suave' : 'border-linea bg-superficie'}`}
    >
      <Image source={imagen as number} style={{ width: 48, height: 40 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      <Text className={`text-[13.5px] ${elegida ? 'font-extra text-acento' : 'font-negrita text-tinta'}`} numberOfLines={2}>
        {titulo}
      </Text>
      <Text className="text-[11.5px] text-gris" numberOfLines={1}>
        {detalle}
      </Text>
    </Pressable>
  );
}

export function SelectorObra({ obras, valor, onCambiar }: { obras: ObraConTotales[]; valor: number | null; onCambiar: (id: number) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s py-[2px]" accessibilityRole="radiogroup" accessibilityLabel="Obra">
      {obras.map((o) => (
        <Tarjeta key={o.id} elegida={o.id === valor} etiqueta={`Obra ${o.nombre}`} imagen={imagenTipo(o.tipo)} titulo={o.nombre} detalle={o.cliente ?? 'Sin cliente'} onPress={() => onCambiar(o.id)} />
      ))}
    </ScrollView>
  );
}

export function SelectorRubro({ rubros, valor, onCambiar, error }: { rubros: Rubro[]; valor: number | null; onCambiar: (id: number) => void; error?: string }) {
  return (
    <View className="gap-s">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s py-[2px]" accessibilityRole="radiogroup" accessibilityLabel="Rubro">
        {rubros.map((r) => (
          <Tarjeta
            key={r.id}
            elegida={r.id === valor}
            etiqueta={`Rubro ${r.nombre}`}
            imagen={imagenCategoria(r.categoria)}
            titulo={r.nombre}
            detalle={r.presupuesto > 0 ? `${calcularDesvio(r.presupuesto, r.gastado).porcentaje} % usado` : 'Sin presupuesto'}
            onPress={() => onCambiar(r.id)}
          />
        ))}
      </ScrollView>
      {error ? <TextoError texto={error} /> : null}
    </View>
  );
}

/** Fotos con cámara o galería (si la cámara no tiene permiso, se avisa y queda la galería). */
export function BloqueFotos({ fotos, onCambiar, maximo = 1, titulo }: { fotos: string[]; onCambiar: (f: string[]) => void; maximo?: number; titulo: string }) {
  const pal = usePaleta();
  const { avisar } = useDialogos();
  const lleno = fotos.length >= maximo;
  const sumar = (nuevas: string[]) => onCambiar(maximo === 1 ? nuevas.slice(0, 1) : [...fotos, ...nuevas].slice(0, maximo));

  async function camara() {
    try {
      const f = await tomarFoto();
      if (f) sumar([f]);
    } catch (e) {
      void avisar({ titulo: e instanceof PermisoNegado ? 'Sin permiso de cámara' : 'No se pudo abrir la cámara', mensaje: e instanceof Error ? e.message : 'Elige la foto desde la galería.', tipo: 'aviso' });
    }
  }
  async function galeria() {
    try {
      sumar(await elegirFotos(maximo > 1));
    } catch {
      void avisar({ titulo: 'No se pudo abrir la galería', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    }
  }

  return (
    <View className="gap-m">
      {fotos.length ? (
        <View className="flex-row flex-wrap gap-s">
          {fotos.map((f, i) => (
            <View key={`${f.slice(-24)}-${i}`}>
              <Miniatura uri={f} tamano={88} titulo={titulo} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quitar foto"
                onPress={() => onCambiar(fotos.filter((_, j) => j !== i))}
                hitSlop={8}
                className="absolute -right-[8px] -top-[8px] h-8 w-8 items-center justify-center rounded-pildora bg-peligro"
              >
                <Ionicons name="close" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
          ))}
        </View>
      ) : (
        <View className="flex-row items-center gap-s rounded-campo bg-fondo p-m">
          <Ionicons name="image-outline" size={20} color={pal.gris} />
          <Text className="flex-1 text-[13px] text-gris">{maximo === 1 ? 'Sin foto. Puedes guardar igual y agregarla después.' : 'Sin fotos todavía. Hasta 6 por avance.'}</Text>
        </View>
      )}
      {!lleno || maximo === 1 ? (
        <View className="flex-row gap-s">
          <BotonDegradado className="flex-1" variante="contorno" texto={fotos.length && maximo === 1 ? 'Otra foto' : 'Cámara'} icono="camera" onPress={() => void camara()} />
          <BotonDegradado className="flex-1" variante="contorno" texto="Galería" icono="images" onPress={() => void galeria()} />
        </View>
      ) : null}
    </View>
  );
}
