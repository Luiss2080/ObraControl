/** Acciones de una obra: exportar CSV (HU-05), cambiar estado, favorita y borrar con sus fotos. */
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { useSesion } from '../../auth';
import { borrarObra, cambiarEstadoObra, marcarFavorita, type ObraConTotales } from '../../db/obras';
import { filasCsv } from '../../db/reportes';
import { compartirTexto } from '../../lib/archivos';
import { borrarFotos } from '../../lib/fotos';
import { hoyISO } from '../../lib/format';
import { ESTADOS_OBRA } from '../../lib/obra';
import { csvGastos } from '../../lib/reporte';
import { useDialogos } from '../ui';

const nombreArchivo = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'obra';

export function useExportarCsv() {
  const db = useSQLiteContext();
  const { avisar, toast } = useDialogos();
  return useCallback(
    async (obraId: number | null, nombre: string) => {
      try {
        const filas = await filasCsv(db, obraId);
        if (!filas.length) return void avisar({ titulo: 'Sin gastos para exportar', mensaje: 'Todavía no hay registros. Carga un gasto y vuelve a intentar.', tipo: 'info' });
        await compartirTexto(`gastos-${nombreArchivo(nombre)}-${hoyISO()}.csv`, csvGastos(filas), 'text/csv');
        toast({ texto: `CSV con ${filas.length} gastos listo`, icono: 'document' });
      } catch (e) {
        void avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
      }
    },
    [db, avisar, toast],
  );
}

export function useAccionesObra(alCambiar: () => void) {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const exportar = useExportarCsv();

  const borrar = useCallback(
    async (o: ObraConTotales) => {
      const ok = await confirmar({
        titulo: 'Borrar obra',
        mensaje: `¿Seguro que quieres borrar «${o.nombre}»? Se borran sus rubros, gastos, avances y todas sus fotos. Esta acción no se puede deshacer.`,
        icono: 'trash-outline',
        textoAceptar: 'Borrar',
        peligro: true,
      });
      if (!ok) return;
      borrarFotos(await borrarObra(db, o.id));
      toast({ texto: 'Obra borrada', icono: 'trash' });
      router.replace('/obras');
    },
    [db, confirmar, toast],
  );

  const menu = useCallback(
    (o: ObraConTotales) => {
      opciones(o.nombre, [
        ...(puede('editar_obra') ? [{ icono: 'create' as const, texto: 'Editar datos de la obra', onPress: () => router.push({ pathname: '/obra', params: { id: String(o.id) } }) }] : []),
        { icono: 'time', texto: 'Línea de tiempo de avance', onPress: () => router.push({ pathname: '/avances', params: { obra: String(o.id) } }) },
        { icono: 'storefront', texto: 'Proveedores de esta obra', onPress: () => router.push({ pathname: '/proveedores', params: { obra: String(o.id) } }) },
        { icono: 'download', texto: 'Exportar gastos (CSV)', onPress: () => void exportar(o.id, o.nombre) },
        {
          icono: o.favorita ? 'star-outline' : 'star',
          texto: o.favorita ? 'Quitar de favoritas' : 'Marcar como favorita',
          onPress: () => void marcarFavorita(db, o.id, !o.favorita).then(alCambiar),
        },
        ...(puede('editar_obra')
          ? ESTADOS_OBRA.filter((e) => e.valor !== o.estado).map((e) => ({
              icono: e.icono,
              texto: `Pasar a «${e.texto}»`,
              onPress: async () => {
                await cambiarEstadoObra(db, o.id, e.valor);
                toast({ texto: `La obra quedó ${e.texto.toLowerCase()}`, icono: e.icono, accion: { texto: 'Deshacer', onPress: () => void cambiarEstadoObra(db, o.id, o.estado).then(alCambiar) } });
                alCambiar();
              },
            }))
          : []),
        ...(puede('borrar_obra') ? [{ icono: 'trash' as const, texto: 'Borrar obra', peligro: true, onPress: () => void borrar(o) }] : []),
      ]);
    },
    [db, opciones, puede, exportar, toast, alCambiar, borrar],
  );

  return { menu, exportar };
}
