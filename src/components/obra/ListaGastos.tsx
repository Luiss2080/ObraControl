/** Lista de gastos agrupada por día, con deslizar para editar o borrar (RP-02 borra la foto). */
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../auth';
import { borrarGasto, type Gasto } from '../../db/gastos';
import { tituloDia } from '../../lib/fechas';
import { borrarFoto } from '../../lib/fotos';
import { formatearMonto, redondear } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { FilaDeslizable, Hoja, Separador, useDialogos } from '../ui';
import { FilaGasto } from './Filas';

export function useBorrarGasto(alBorrar: () => void) {
  const db = useSQLiteContext();
  const { confirmar, toast } = useDialogos();
  return useCallback(
    async (g: Gasto) => {
      const ok = await confirmar({
        titulo: 'Borrar gasto',
        mensaje: `¿Seguro que quieres borrar «${g.descripcion}» por ${formatearMonto(g.monto)}?${g.comprobante_uri ? ' Borrar el gasto borra su foto.' : ''} El desvío del rubro se recalcula. Esta acción no se puede deshacer.`,
        icono: 'trash-outline',
        textoAceptar: 'Borrar',
        peligro: true,
      });
      if (!ok) return false;
      borrarFoto(await borrarGasto(db, g.id));
      toast({ texto: 'Gasto borrado', icono: 'trash' });
      alBorrar();
      return true;
    },
    [db, confirmar, toast, alBorrar],
  );
}

/** Agrupa por fecha (los gastos ya vienen ordenados del más nuevo al más viejo). */
export function agruparPorDia(gastos: Gasto[]): { fecha: string; total: number; gastos: Gasto[] }[] {
  const grupos: { fecha: string; total: number; gastos: Gasto[] }[] = [];
  for (const g of gastos) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.fecha === g.fecha) {
      ultimo.gastos.push(g);
      ultimo.total = redondear(ultimo.total + g.monto);
    } else grupos.push({ fecha: g.fecha, total: g.monto, gastos: [g] });
  }
  return grupos;
}

export function ListaGastos({ gastos, hoy, conObra, oculto, alCambiar }: { gastos: Gasto[]; hoy: string; conObra?: boolean; oculto?: boolean; alCambiar: () => void }) {
  const pal = usePaleta();
  const { puede } = useSesion();
  const borrar = useBorrarGasto(alCambiar);
  const editar = (g: Gasto) => router.push({ pathname: '/gasto', params: { id: String(g.id) } });
  return (
    <View className="gap-m">
      {agruparPorDia(gastos).map((grupo) => (
        <View key={grupo.fecha} className="gap-s">
          <View className="flex-row items-center justify-between px-s">
            <Text className="font-extra text-[13.5px] text-gris">{tituloDia(grupo.fecha, hoy)}</Text>
            <Text className="font-negrita text-[13px] text-gris">{oculto ? 'Bs •••' : formatearMonto(grupo.total)}</Text>
          </View>
          <Hoja relleno={espacios.m}>
            {grupo.gastos.map((g, i) => (
              <View key={g.id}>
                {i > 0 ? <Separador /> : null}
                <FilaDeslizable
                  acciones={[
                    { texto: 'Editar', icono: 'create', color: pal.acento, onPress: () => editar(g) },
                    ...(puede('borrar_gasto') ? [{ texto: 'Borrar', icono: 'trash' as const, color: pal.peligro, onPress: () => void borrar(g) }] : []),
                  ]}
                >
                  <FilaGasto g={g} hoy={hoy} conObra={conObra} oculto={oculto} onPress={() => editar(g)} />
                </FilaDeslizable>
              </View>
            ))}
          </Hoja>
        </View>
      ))}
    </View>
  );
}
