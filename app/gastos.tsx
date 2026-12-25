import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { ListaGastos } from '../src/components/obra/ListaGastos';
import { useExportarCsv } from '../src/components/obra/useAccionesObra';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, ContadorMonto, EncabezadoApp, Hoja, Pantalla, VerMas } from '../src/components/ui';
import { listarGastos, type Gasto } from '../src/db/gastos';
import { listarObras, type ObraConTotales } from '../src/db/obras';
import { inicioMes, sumarDias, sumarMeses } from '../src/lib/fechas';
import { hoyISO, redondear } from '../src/lib/format';
import { semanaDe } from '../src/lib/reporte';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

type Periodo = 'todo' | 'semana' | 'mes' | 'mes_anterior';
const TANDA = 40;

function rango(p: Periodo, hoy: string): { desde: string | null; hasta: string | null } {
  if (p === 'semana') return { desde: semanaDe(hoy).desde, hasta: null };
  if (p === 'mes') return { desde: inicioMes(hoy), hasta: null };
  if (p === 'mes_anterior') return { desde: sumarMeses(hoy, -1), hasta: sumarDias(inicioMes(hoy), -1) };
  return { desde: null, hasta: null };
}

/** Historial de todos los gastos: buscador, filtros por período, obra y comprobante, agrupado por día. */
export default function Gastos() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { ocultarMontos } = usePreferencias();
  const exportar = useExportarCsv();
  const params = useLocalSearchParams<{ buscar?: string }>();
  const [obras, setObras] = useState<ObraConTotales[]>([]);
  const [gastos, setGastos] = useState<Gasto[] | null>(null);
  const [buscar, setBuscar] = useState(params.buscar ?? '');
  const [periodo, setPeriodo] = useState<Periodo>(params.buscar ? 'todo' : 'mes');
  const [obraId, setObraId] = useState(0);
  const [soloSinFoto, setSoloSinFoto] = useState<'todos' | 'sin_foto'>('todos');
  const [visibles, setVisibles] = useState(TANDA);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = rango(periodo, hoyISO());
      const [o, g] = await Promise.all([listarObras(db), listarGastos(db, { ...r, obraId: obraId || null, buscar })]);
      setObras(o);
      setGastos(g);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, periodo, obraId, buscar]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  // Al cambiar el filtro se vuelve a la primera tanda (ajuste de estado durante el render).
  const claveFiltro = JSON.stringify([periodo, obraId, buscar, soloSinFoto]);
  const [filtroAnterior, setFiltroAnterior] = useState(claveFiltro);
  if (filtroAnterior !== claveFiltro) {
    setFiltroAnterior(claveFiltro);
    setVisibles(TANDA);
  }

  const lista = (gastos ?? []).filter((g) => soloSinFoto === 'todos' || !g.comprobante_uri);
  const total = redondear(lista.reduce((s, g) => s + g.monto, 0));
  const nombreObra = obras.find((o) => o.id === obraId)?.nombre ?? 'todas';

  const encabezado = (
    <EncabezadoApp
      titulo="Gastos"
      subtitulo="Lo que se compró y se pagó"
      acciones={<BotonRedondo icono="download-outline" etiqueta="Exportar CSV" onPress={() => void exportar(obraId || null, obraId ? nombreObra : 'todas-las-obras')} />}
    />
  );

  return (
    <Pantalla
      encabezado={encabezado}
      barra="gastos"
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
        <Hoja relleno={espacios.m} curva className="gap-m">
          <View className="px-s pt-s">
            <Text className="text-[13px] text-gris">Total del filtro ({lista.length} {lista.length === 1 ? 'gasto' : 'gastos'})</Text>
            <ContadorMonto valor={total} oculto={ocultarMontos} className="font-extra text-[30px] text-tinta" adjustsFontSizeToFit numberOfLines={1} />
          </View>
          <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar por descripción, proveedor, rubro u obra" />
          <Chips<Periodo>
            etiqueta="Período"
            deslizable
            valor={periodo}
            onCambiar={setPeriodo}
            opciones={[
              { valor: 'semana', texto: 'Esta semana' },
              { valor: 'mes', texto: 'Este mes' },
              { valor: 'mes_anterior', texto: 'Mes anterior' },
              { valor: 'todo', texto: 'Todo' },
            ]}
          />
          <Chips<number> etiqueta="Obra" deslizable valor={obraId} onCambiar={setObraId} opciones={[{ valor: 0, texto: 'Todas las obras', icono: 'business' }, ...obras.map((o) => ({ valor: o.id, texto: o.nombre }))]} />
          <Chips
            etiqueta="Comprobante"
            valor={soloSinFoto}
            onCambiar={setSoloSinFoto}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'sin_foto', texto: 'Sin comprobante', icono: 'camera', contador: (gastos ?? []).filter((g) => !g.comprobante_uri).length },
            ]}
          />
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer los gastos." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !gastos ? (
        <Cargando filas={4} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={buscar ? 'Sin resultados' : 'Todavía no hay registros'}
          mensaje={buscar ? 'Prueba con otra palabra o cambia el período.' : 'Los gastos que cargues van a aparecer aquí, agrupados por día.'}
          imagen={buscar ? imagenes.vacios.busqueda : imagenes.vacios.gastos}
          accion={buscar ? undefined : 'Registrar gasto'}
          iconoAccion="add-circle"
          onAccion={() => router.push('/gasto')}
        />
      ) : (
        <>
          <ListaGastos gastos={lista.slice(0, visibles)} hoy={hoy} conObra oculto={ocultarMontos} alCambiar={cargar} />
          {lista.length > visibles ? <VerMas restan={lista.length - visibles} tanda={TANDA} nombre={['gasto', 'gastos']} onPress={() => setVisibles((v) => v + TANDA)} /> : null}
        </>
      )}
    </Pantalla>
  );
}
