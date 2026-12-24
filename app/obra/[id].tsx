import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FilaActividad } from '../../src/components/FilaActividad';
import { FilaRubro } from '../../src/components/obra/Filas';
import { colorNivel } from '../../src/components/obra/Piezas';
import { ResumenObra } from '../../src/components/obra/ResumenObra';
import { useAccionesObra } from '../../src/components/obra/useAccionesObra';
import { AccesoRapido, Aparece, Aviso, BotonRedondo, Cargando, Dona, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { obtenerObra, type ObraConTotales } from '../../src/db/obras';
import { actividadReciente, type Actividad } from '../../src/db/reportes';
import { borrarRubro, listarRubros, moverRubro, type Rubro } from '../../src/db/rubros';
import { nivelDesvio } from '../../src/lib/desvio';
import { borrarFotos } from '../../src/lib/fotos';
import { hoyISO, montoCorto } from '../../src/lib/format';
import { textoEstadoObra } from '../../src/lib/obra';
import { useDiseno } from '../../src/ui/diseno';
import { imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { usePreferencias } from '../../src/ui/preferencias';
import { espacios } from '../../src/ui/tokens';

type Datos = { obra: ObraConTotales; rubros: Rubro[]; actividad: Actividad[] };

/** Detalle de obra: resumen del desvío, accesos, rubros con su consumo y actividad reciente. */
export default function DetalleObra() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { id } = useLocalSearchParams<{ id: string }>();
  const obraId = Number(id);
  const { puede } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const { ocultarMontos } = usePreferencias();
  const { esTablet } = useDiseno();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<'no_existe' | 'lectura' | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setError(null);
    try {
      const [obra, rubros, actividad] = await Promise.all([obtenerObra(db, obraId), listarRubros(db, obraId), actividadReciente(db, 5, obraId)]);
      if (!obra) return setError('no_existe');
      setDatos({ obra, rubros, actividad });
    } catch (e) {
      console.error(e);
      setError('lectura');
    }
  }, [db, obraId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  const { menu, exportar } = useAccionesObra(cargar);

  function menuRubro(r: Rubro, i: number, total: number) {
    if (!puede('editar_rubro')) return router.push(`/rubro/${r.id}`);
    opciones(r.nombre, [
      { icono: 'list', texto: 'Ver gastos del rubro', onPress: () => router.push(`/rubro/${r.id}`) },
      { icono: 'create', texto: 'Editar rubro y presupuesto', onPress: () => router.push({ pathname: '/rubro', params: { obra: String(obraId), id: String(r.id) } }) },
      ...(i > 0 ? [{ icono: 'arrow-up' as const, texto: 'Subir en la lista', onPress: () => void moverRubro(db, obraId, r.id, -1).then(cargar) }] : []),
      ...(i < total - 1 ? [{ icono: 'arrow-down' as const, texto: 'Bajar en la lista', onPress: () => void moverRubro(db, obraId, r.id, 1).then(cargar) }] : []),
      {
        icono: 'trash',
        texto: 'Borrar rubro',
        peligro: true,
        onPress: async () => {
          const ok = await confirmar({
            titulo: 'Borrar rubro',
            mensaje: `¿Seguro que quieres borrar «${r.nombre}»? Se borran sus ${r.cantidad} gastos con sus comprobantes. Esta acción no se puede deshacer.`,
            icono: 'trash-outline',
            textoAceptar: 'Borrar',
            peligro: true,
          });
          if (!ok) return;
          borrarFotos(await borrarRubro(db, r.id));
          toast({ texto: 'Rubro borrado', icono: 'trash' });
          void cargar();
        },
      },
    ]);
  }

  const o = datos?.obra;
  const encabezado = (
    <EncabezadoApp
      titulo={o?.nombre ?? 'Obra'}
      subtitulo={o ? `${o.cliente ?? 'Sin cliente'} · ${textoEstadoObra(o.estado)}` : undefined}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/obras'))}
      acciones={o ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Opciones de la obra" onPress={() => menu(o)} /> : undefined}
    />
  );

  if (error === 'no_existe') {
    return (
      <Pantalla encabezado={encabezado}>
        <Aviso titulo="La obra ya no existe" mensaje="Puede que se haya borrado." imagen={imagenes.vacios.busqueda} accion="Ver obras" onAccion={() => router.replace('/obras')} />
      </Pantalla>
    );
  }

  const conGasto = (datos?.rubros ?? []).filter((r) => r.gastado > 0);
  const colores = [pal.acento, '#0EA5E9', '#8B5CF6', '#F97316', '#14B8A6', '#EC4899', '#64748B', '#84CC16', '#EAB308'];

  return (
    <Pantalla
      encabezado={encabezado}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudo leer la obra." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !datos || !o ? (
        <Cargando filas={3} />
      ) : (
        <>
          <Aparece>
            <ResumenObra o={o} rubros={datos.rubros} oculto={ocultarMontos} />
          </Aparece>

          <Aparece indice={1} className="flex-row gap-s">
            {[
              { icono: 'receipt' as const, titulo: 'Gasto', detalle: 'con foto', onPress: () => router.push({ pathname: '/gasto', params: { obra: String(obraId) } }) },
              { icono: 'trending-up' as const, titulo: 'Avance', detalle: 'con fotos', onPress: () => router.push({ pathname: '/avance', params: { obra: String(obraId) } }) },
              { icono: 'document-text' as const, titulo: 'Reporte', detalle: 'PDF semanal', onPress: () => router.push({ pathname: '/reporte', params: { obra: String(obraId) } }) },
              { icono: 'download' as const, titulo: 'Exportar', detalle: 'CSV', onPress: () => void exportar(o.id, o.nombre) },
            ].map((a) => (
              <View key={a.titulo} className="flex-1">
                <AccesoRapido {...a} />
              </View>
            ))}
          </Aparece>

          <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
            <Aparece indice={2} className={`gap-m ${esTablet ? 'flex-[3]' : ''}`}>
              <TituloSeccion
                titulo="Rubros"
                subtitulo={datos.rubros.length ? 'Toca uno para ver sus gastos; mantén presionado para más opciones' : undefined}
                accion={puede('editar_rubro') ? 'Agregar' : undefined}
                onAccion={() => router.push({ pathname: '/rubro', params: { obra: String(obraId) } })}
              />
              {datos.rubros.length === 0 ? (
                <Aviso
                  titulo="Sin rubros todavía"
                  mensaje="Divide el presupuesto en rubros (obra gruesa, electricidad, pintura...) para ver el desvío de cada uno."
                  imagen={imagenes.vacios.rubros}
                  accion={puede('editar_rubro') ? 'Agregar rubro' : undefined}
                  iconoAccion="add-circle"
                  onAccion={() => router.push({ pathname: '/rubro', params: { obra: String(obraId) } })}
                />
              ) : (
                <Hoja relleno={espacios.m}>
                  {datos.rubros.map((r, i) => (
                    <View key={r.id}>
                      {i > 0 ? <Separador /> : null}
                      <FilaRubro r={r} umbral={o.umbral} oculto={ocultarMontos} onPress={() => router.push(`/rubro/${r.id}`)} onLargo={() => menuRubro(r, i, datos.rubros.length)} />
                    </View>
                  ))}
                </Hoja>
              )}
            </Aparece>

            <Aparece indice={3} className={`gap-m ${esTablet ? 'flex-[2]' : ''}`}>
              {conGasto.length > 1 ? (
                <>
                  <TituloSeccion titulo="En qué se gastó" />
                  <Hoja relleno={espacios.l} className="items-center">
                    <Dona
                      porciones={conGasto.map((r, i) => ({ clave: String(r.id), texto: r.nombre, valor: r.gastado, color: nivelDesvio(r.presupuesto, r.gastado, o.umbral) === 'sobrecosto' ? colorNivel(pal, 'sobrecosto') : colores[i % colores.length] }))}
                      centro={ocultarMontos ? 'Bs •••' : montoCorto(o.gastado)}
                      subtitulo="gastado"
                    />
                  </Hoja>
                </>
              ) : null}
              <TituloSeccion titulo="Últimos movimientos" accion="Línea de tiempo" onAccion={() => router.push({ pathname: '/avances', params: { obra: String(obraId) } })} />
              {datos.actividad.length === 0 ? (
                <Aviso titulo="Sin movimientos" mensaje="Todavía no hay registros de gastos ni avances en esta obra." imagen={imagenes.vacios.gastos} />
              ) : (
                <Hoja relleno={espacios.m}>
                  {datos.actividad.map((a, i) => (
                    <View key={`${a.tipo}-${a.id}`}>
                      {i > 0 ? <Separador /> : null}
                      <FilaActividad a={a} hoy={hoy} oculto={ocultarMontos} conObra={false} onPress={() => router.push(a.tipo === 'gasto' ? { pathname: '/gasto', params: { id: String(a.id) } } : { pathname: '/avances', params: { obra: String(obraId) } })} />
                    </View>
                  ))}
                </Hoja>
              )}
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}
