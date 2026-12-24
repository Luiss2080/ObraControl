import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Actividad } from '../db/reportes';
import { fechaAmigable } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { usePaleta } from '../ui/paleta';
import { Text } from './Texto';
import { Pulsa } from './ui';

/** Fila de la actividad: un gasto cargado o un avance registrado, con su obra. */
export function FilaActividad({ a, hoy, oculto, onPress, conObra = true }: { a: Actividad; hoy: string; oculto?: boolean; onPress: () => void; conObra?: boolean }) {
  const pal = usePaleta();
  const gasto = a.tipo === 'gasto';
  return (
    <Pulsa onPress={onPress} accessibilityLabel={`${gasto ? 'Gasto' : 'Avance'}: ${a.titulo}, ${a.detalle ?? ''}, ${a.obra}`} className="min-h-[60px] flex-row items-center gap-m py-s">
      <View className={`h-11 w-11 items-center justify-center rounded-icono ${gasto ? 'bg-marca-suave' : 'bg-exito-suave'}`}>
        <Ionicons name={gasto ? 'receipt' : 'trending-up'} size={20} color={gasto ? pal.acento : pal.exito} />
      </View>
      <View className="flex-1">
        <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
          {a.titulo}
        </Text>
        <Text className="mt-px text-[12.5px] text-gris" numberOfLines={1}>
          {conObra ? `${a.obra} · ` : ''}
          {a.detalle} · {fechaAmigable(a.fecha.slice(0, 10), hoy)}
        </Text>
      </View>
      <View className="items-end gap-[2px]">
        {a.monto != null ? <Text className="font-extra text-[14.5px] text-tinta">{oculto ? 'Bs •••' : formatearMonto(a.monto)}</Text> : null}
        {a.foto ? <Ionicons name={gasto ? 'camera' : 'images'} size={14} color={pal.gris} accessibilityLabel={gasto ? 'Con comprobante' : 'Con fotos'} /> : null}
      </View>
    </Pulsa>
  );
}
