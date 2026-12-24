/** Filas y tarjetas de obras, rubros y gastos. */
import { Ionicons } from '@expo/vector-icons';
import { Image, View } from 'react-native';

import type { Gasto } from '../../db/gastos';
import type { ObraConTotales } from '../../db/obras';
import type { Rubro } from '../../db/rubros';
import { calcularDesvio, nivelDesvio } from '../../lib/desvio';
import { fechaAmigable } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { textoEstadoObra, textoMedio } from '../../lib/obra';
import { imagenCategoria, imagenTipo } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { Text } from '../Texto';
import { Hoja, Insignia, Pulsa } from '../ui';
import { BarraConsumo, colorNivel, Miniatura } from './Piezas';

const TONO_ESTADO = { en_curso: 'marca', pausada: 'neutro', terminada: 'exito' } as const;

/** Tarjeta de una obra para la lista y el inicio. */
export function TarjetaObra({ o, onPress, onLargo, oculto }: { o: ObraConTotales; onPress: () => void; onLargo?: () => void; oculto?: boolean }) {
  const pal = usePaleta();
  const nivel = nivelDesvio(o.presupuesto, o.gastado, o.umbral);
  const d = calcularDesvio(o.presupuesto, o.gastado);
  const monto = (n: number) => (oculto ? 'Bs •••' : formatearMonto(n));
  return (
    <Pulsa onPress={onPress} onLongPress={onLargo} accessibilityLabel={`Obra ${o.nombre}, ${textoEstadoObra(o.estado)}, ${d.porcentaje} % del presupuesto usado`}>
      <Hoja relleno={14} className="gap-m">
        <View className="flex-row items-center gap-m">
          <Image source={imagenTipo(o.tipo)} style={{ width: 58, height: 44 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <View className="flex-1">
            <View className="flex-row items-center gap-[6px]">
              {o.favorita ? <Ionicons name="star" size={14} color={pal.aviso} accessibilityLabel="Favorita" /> : null}
              <Text className="flex-1 font-extra text-[16px] text-tinta" numberOfLines={1}>
                {o.nombre}
              </Text>
            </View>
            <Text className="text-[12.5px] text-gris" numberOfLines={1}>
              {o.cliente ?? 'Sin cliente'} · {o.rubros} {o.rubros === 1 ? 'rubro' : 'rubros'}
            </Text>
          </View>
          <Insignia texto={textoEstadoObra(o.estado)} tono={TONO_ESTADO[o.estado as keyof typeof TONO_ESTADO] ?? 'marca'} />
        </View>
        <BarraConsumo presupuesto={o.presupuesto} gastado={o.gastado} nivel={nivel} avance={o.avance} />
        <View className="flex-row items-end justify-between gap-s">
          <Text className="text-[13px] text-gris">
            <Text className="font-extra text-[14px] text-tinta">{monto(o.gastado)}</Text> de {monto(o.presupuesto)}
          </Text>
          <Text className="font-extra text-[13px]" style={{ color: colorNivel(pal, nivel) }}>
            {d.porcentaje} %{o.avance != null ? ` · avance ${o.avance} %` : ''}
          </Text>
        </View>
        {o.excedidos > 0 ? (
          <View className="flex-row items-center gap-[6px] rounded-pildora bg-peligro-suave px-m py-[6px]">
            <Ionicons name="alert-circle" size={15} color={pal.peligro} />
            <Text className="font-negrita text-[12.5px] text-peligro dark:text-peligro-claro">
              {o.excedidos} {o.excedidos === 1 ? 'rubro con sobrecosto' : 'rubros con sobrecosto'}
            </Text>
          </View>
        ) : null}
      </Hoja>
    </Pulsa>
  );
}

/** Fila de un rubro dentro del detalle de la obra. */
export function FilaRubro({ r, umbral, onPress, onLargo, oculto }: { r: Rubro; umbral: number; onPress: () => void; onLargo?: () => void; oculto?: boolean }) {
  const pal = usePaleta();
  const nivel = nivelDesvio(r.presupuesto, r.gastado, umbral);
  const d = calcularDesvio(r.presupuesto, r.gastado);
  const monto = (n: number) => (oculto ? 'Bs •••' : formatearMonto(n));
  return (
    <Pulsa onPress={onPress} onLongPress={onLargo} accessibilityLabel={`Rubro ${r.nombre}: ${d.porcentaje} % usado`} className="gap-s py-m">
      <View className="flex-row items-center gap-m">
        <Image source={imagenCategoria(r.categoria)} style={{ width: 44, height: 44 }} accessibilityIgnoresInvertColors />
        <View className="flex-1">
          <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
            {r.nombre}
          </Text>
          <Text className="text-[12.5px] text-gris" numberOfLines={1}>
            {monto(r.gastado)} de {monto(r.presupuesto)} · {r.cantidad} {r.cantidad === 1 ? 'gasto' : 'gastos'}
          </Text>
        </View>
        <View className="items-end">
          <Text className="font-extra text-[15px]" style={{ color: colorNivel(pal, nivel) }}>
            {d.porcentaje} %
          </Text>
          {d.excedido ? <Text className="font-negrita text-[11.5px] text-peligro dark:text-peligro-claro">+{monto(d.diferencia)}</Text> : null}
        </View>
      </View>
      <BarraConsumo presupuesto={r.presupuesto} gastado={r.gastado} nivel={nivel} avance={r.avance} alto={8} />
    </Pulsa>
  );
}

/** Fila de un gasto: descripción, proveedor, fecha, medio, monto y miniatura del comprobante. */
export function FilaGasto({ g, hoy, onPress, conObra, oculto }: { g: Gasto; hoy: string; onPress: () => void; conObra?: boolean; oculto?: boolean }) {
  const pal = usePaleta();
  return (
    <View className="min-h-[64px] flex-row items-center gap-m py-s">
      {g.comprobante_uri ? (
        <Miniatura uri={g.comprobante_uri} tamano={48} titulo={`comprobante de ${g.descripcion}`} />
      ) : (
        <View className="h-12 w-12 items-center justify-center rounded-icono bg-fondo" accessibilityLabel="Sin comprobante">
          <Ionicons name="receipt-outline" size={20} color={pal.gris} />
        </View>
      )}
      <Pulsa onPress={onPress} accessibilityLabel={`Gasto ${g.descripcion}, ${formatearMonto(g.monto)}`} className="flex-1 flex-row items-center gap-s">
        <View className="flex-1">
          <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
            {g.descripcion}
          </Text>
          <Text className="text-[12.5px] text-gris" numberOfLines={1}>
            {conObra ? `${g.obra} · ${g.rubro}` : g.proveedor ?? 'Sin proveedor'} · {fechaAmigable(g.fecha, hoy)}
          </Text>
          <Text className="text-[11.5px] text-gris" numberOfLines={1}>
            {conObra && g.proveedor ? `${g.proveedor} · ` : ''}
            {textoMedio(g.medio)}
            {g.cantidad ? ` · ${g.cantidad}` : ''}
          </Text>
        </View>
        <Text className="font-extra text-[15px] text-tinta">{oculto ? 'Bs •••' : formatearMonto(g.monto)}</Text>
      </Pulsa>
    </View>
  );
}
