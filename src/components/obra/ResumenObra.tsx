/** Hoja principal del detalle de obra: gastado contra presupuesto, avance, proyección y plazo. */
import { View } from 'react-native';

import type { ObraConTotales } from '../../db/obras';
import type { Rubro } from '../../db/rubros';
import { avancePonderado, proyeccionFinal, resumirObra } from '../../lib/desvio';
import { formatearMonto, hoyISO, montoCorto } from '../../lib/format';
import { textoTipoObra } from '../../lib/obra';
import { diasParaEntrega } from '../../lib/reporte';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { ContadorMonto, Hoja } from '../ui';
import { BarraConsumo, colorNivel, Dato, InsigniaNivel } from './Piezas';

export function ResumenObra({ o, rubros, oculto }: { o: ObraConTotales; rubros: Rubro[]; oculto?: boolean }) {
  const pal = usePaleta();
  const res = resumirObra(o.presupuesto_total, rubros, o.umbral);
  const avance = o.avance ?? avancePonderado(rubros);
  const proy = proyeccionFinal(res.gastado, avance);
  const dias = diasParaEntrega(o.fecha_fin, hoyISO());
  const m = (n: number) => (oculto ? 'Bs •••' : montoCorto(n));
  return (
    <Hoja relleno={espacios.xl} curva className="gap-m">
      <View className="flex-row items-center justify-between gap-s">
        <Text className="text-[14px] text-gris">Gastado real</Text>
        <InsigniaNivel nivel={res.nivel} />
      </View>
      <ContadorMonto valor={res.gastado} oculto={oculto} className="font-extra text-[38px] tracking-[-1px] text-tinta" adjustsFontSizeToFit numberOfLines={1} />
      <BarraConsumo presupuesto={res.presupuesto} gastado={res.gastado} nivel={res.nivel} avance={avance} alto={12} />
      <Text className="text-[13px] text-gris">
        {res.desvio.porcentaje} % de {oculto ? 'Bs •••' : formatearMonto(res.presupuesto)} presupuestado
        {avance != null ? ` · la línea negra marca el avance (${avance} %)` : ''}
      </Text>
      <View className="flex-row gap-m rounded-boton bg-fondo p-m">
        <Dato etiqueta={res.disponible < 0 ? 'Pasado' : 'Disponible'} valor={m(Math.abs(res.disponible))} color={res.disponible < 0 ? pal.peligro : undefined} />
        <Dato etiqueta="Avance" valor={avance != null ? `${avance} %` : 'Sin dato'} />
        <Dato etiqueta="Al terminar" valor={proy != null ? m(proy) : 'Sin dato'} color={proy != null && proy > res.presupuesto ? pal.peligro : undefined} />
      </View>
      <View className="flex-row flex-wrap gap-x-l gap-y-[4px]">
        <Text className="text-[12.5px] text-gris">{textoTipoObra(o.tipo)}</Text>
        {res.sobrecosto > 0 ? (
          <Text className="font-negrita text-[12.5px]" style={{ color: colorNivel(pal, 'sobrecosto') }}>
            Sobrecosto en rubros: {oculto ? 'Bs •••' : formatearMonto(res.sobrecosto)}
          </Text>
        ) : null}
        {dias != null ? (
          <Text className="font-negrita text-[12.5px]" style={{ color: dias < 0 ? pal.peligro : dias <= 7 ? pal.aviso : pal.gris }}>
            {dias < 0 ? `Entrega atrasada ${-dias} ${dias === -1 ? 'día' : 'días'}` : dias === 0 ? 'Se entrega hoy' : `Entrega en ${dias} ${dias === 1 ? 'día' : 'días'}`}
          </Text>
        ) : null}
      </View>
    </Hoja>
  );
}
