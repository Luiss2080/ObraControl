import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { TarjetaObra } from '../src/components/obra/Filas';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, useDialogos, VerMas } from '../src/components/ui';
import { cambiarEstadoObra, listarObras, marcarFavorita, type ObraConTotales } from '../src/db/obras';
import { ESTADOS_OBRA } from '../src/lib/obra';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todas' | 'favoritas' | 'en_curso' | 'pausada' | 'terminada';
const TANDA = 20;

/** Lista de obras: buscador, filtros por estado, favoritas y acciones con toque largo. */
export default function Obras() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { puede } = useSesion();
  const { opciones, toast } = useDialogos();
  const { columnas, anchoUtil } = useDiseno();
  const [lista, setLista] = useState<ObraConTotales[] | null>(null);
  const [todas, setTodas] = useState<ObraConTotales[]>([]);
  const [buscar, setBuscar] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [visibles, setVisibles] = useState(TANDA);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const estado = filtro === 'todas' || filtro === 'favoritas' ? null : filtro;
      const [r, t] = await Promise.all([listarObras(db, { buscar, estado, favoritas: filtro === 'favoritas' }), listarObras(db)]);
      setLista(r);
      setTodas(t);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, buscar, filtro]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  // Al cambiar el filtro se vuelve a la primera tanda (ajuste de estado durante el render).
  const claveFiltro = JSON.stringify([buscar, filtro]);
  const [filtroAnterior, setFiltroAnterior] = useState(claveFiltro);
  if (filtroAnterior !== claveFiltro) {
    setFiltroAnterior(claveFiltro);
    setVisibles(TANDA);
  }

  function menu(o: ObraConTotales) {
    opciones(o.nombre, [
      { icono: 'open-outline', texto: 'Abrir obra', onPress: () => router.push(`/obra/${o.id}`) },
      { icono: 'receipt', texto: 'Registrar gasto', onPress: () => router.push({ pathname: '/gasto', params: { obra: String(o.id) } }) },
      { icono: 'trending-up', texto: 'Registrar avance', onPress: () => router.push({ pathname: '/avance', params: { obra: String(o.id) } }) },
      { icono: 'document-text', texto: 'Reporte semanal', onPress: () => router.push({ pathname: '/reporte', params: { obra: String(o.id) } }) },
      {
        icono: o.favorita ? 'star-outline' : 'star',
        texto: o.favorita ? 'Quitar de favoritas' : 'Marcar como favorita',
        onPress: async () => {
          await marcarFavorita(db, o.id, !o.favorita);
          toast({ texto: o.favorita ? 'Se quitó de favoritas' : 'Obra marcada como favorita', icono: 'star' });
          void cargar();
        },
      },
      ...(puede('editar_obra')
        ? ESTADOS_OBRA.filter((e) => e.valor !== o.estado).map((e) => ({
            icono: e.icono,
            texto: `Pasar a «${e.texto}»`,
            onPress: async () => {
              await cambiarEstadoObra(db, o.id, e.valor);
              toast({ texto: `La obra quedó ${e.texto.toLowerCase()}`, icono: e.icono, accion: { texto: 'Deshacer', onPress: () => void cambiarEstadoObra(db, o.id, o.estado).then(cargar) } });
              void cargar();
            },
          }))
        : []),
    ]);
  }

  const contar = (f: Filtro) => (f === 'todas' ? todas.length : f === 'favoritas' ? todas.filter((o) => o.favorita).length : todas.filter((o) => o.estado === f).length);
  const ancho = anchoCelda(anchoUtil, columnas, espacios.m);
  const encabezado = (
    <EncabezadoApp
      titulo="Obras"
      subtitulo={lista ? `${todas.length} ${todas.length === 1 ? 'obra' : 'obras'} en total` : 'Cargando...'}
      acciones={puede('editar_obra') ? <BotonRedondo icono="add" etiqueta="Nueva obra" onPress={() => router.push('/obra')} /> : undefined}
    />
  );

  return (
    <Pantalla
      encabezado={encabezado}
      barra="obras"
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
      <Aparece>
        <Hoja relleno={espacios.m} className="gap-m">
          <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar por obra, cliente o dirección" />
          <Chips<Filtro>
            etiqueta="Filtrar obras"
            deslizable
            valor={filtro}
            onCambiar={setFiltro}
            opciones={[
              { valor: 'todas', texto: 'Todas', contador: contar('todas') },
              { valor: 'favoritas', texto: 'Favoritas', icono: 'star', contador: contar('favoritas') },
              ...ESTADOS_OBRA.map((e) => ({ valor: e.valor as Filtro, texto: e.texto, icono: e.icono, contador: contar(e.valor) })),
            ]}
          />
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer las obras." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={3} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={buscar ? 'Sin resultados' : filtro === 'favoritas' ? 'Sin favoritas' : 'Todavía no hay obras'}
          mensaje={buscar ? 'Prueba con otro nombre, cliente o dirección.' : filtro === 'favoritas' ? 'Mantén presionada una obra para marcarla como favorita.' : 'Crea una obra con su presupuesto por rubro.'}
          imagen={buscar ? imagenes.vacios.busqueda : filtro === 'favoritas' ? imagenes.vacios.favoritos : imagenes.vacios.obras}
          accion={!buscar && filtro === 'todas' && puede('editar_obra') ? 'Nueva obra' : undefined}
          iconoAccion="add-circle"
          onAccion={() => router.push('/obra')}
        />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-m">
            {lista.slice(0, visibles).map((o, i) => (
              <Aparece key={o.id} indice={Math.min(i, 6)} style={{ width: columnas > 1 ? ancho : '100%' }}>
                <TarjetaObra o={o} onPress={() => router.push(`/obra/${o.id}`)} onLargo={() => menu(o)} />
              </Aparece>
            ))}
          </View>
          {lista.length > visibles ? <VerMas restan={lista.length - visibles} tanda={TANDA} nombre={['obra', 'obras']} onPress={() => setVisibles((v) => v + TANDA)} /> : null}
        </>
      )}
    </Pantalla>
  );
}
