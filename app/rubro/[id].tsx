import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { ListaGastos } from '../../src/components/obra/ListaGastos';
import { BarraConsumo, colorNivel, Dato, InsigniaNivel } from '../../src/components/obra/Piezas';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, VerMas } from '../../src/components/ui';
import { listarGastos, type Gasto } from '../../src/db/gastos';
import { obtenerObra } from '../../src/db/obras';
import { obtenerRubro, type Rubro } from '../../src/db/rubros';
import { calcularDesvio, gastoAdelantado, nivelDesvio } from '../../src/lib/desvio';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { textoCategoria } from '../../src/lib/obra';
import { imagenCategoria, imagenes } from '../../src/ui/imagenes';
import { usePaleta } from '../../src/ui/paleta';
import { usePreferencias } from '../../src/ui/preferencias';
import { espacios } from '../../src/ui/tokens';
import { volver } from '../../src/lib/navegacion';

type Filtro = 'todos' | 'con_foto' | 'sin_foto';
const TANDA = 30;

/** HU-01: historial de gastos del rubro, con fecha y proveedor, y su desvío (RP-01: se recalcula al leer). */
export default function DetalleRubro() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { id } = useLocalSearchParams<{ id: string }>();
  const rubroId = Number(id);
  const { puede } = useSesion();
  const { ocultarMontos } = usePreferencias();
  const [rubro, setRubro] = useState<Rubro | null>(null);
  const [umbral, setUmbral] = useState(90);
  const [gastos, setGastos] = useState<Gasto[] | null>(null);
  const [buscar, setBuscar] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [visibles, setVisibles] = useState(TANDA);
  const [error, setError] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const r = await obtenerRubro(db, rubroId);
      setRubro(r);
      if (!r) return setGastos([]);
      const [o, g] = await Promise.all([obtenerObra(db, r.obra_id), listarGastos(db, { rubroId })]);
      setUmbral(o?.umbral ?? 90);
      setGastos(g);
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, rubroId]);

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

  const q = buscar.trim().toLowerCase();
  const lista = (gastos ?? []).filter(
    (g) => (filtro === 'todos' || (filtro === 'con_foto') === !!g.comprobante_uri) && (!q || g.descripcion.toLowerCase().includes(q) || (g.proveedor ?? '').toLowerCase().includes(q)),
  );
  const nivel = rubro ? nivelDesvio(rubro.presupuesto, rubro.gastado, umbral) : 'ok';
  const d = rubro ? calcularDesvio(rubro.presupuesto, rubro.gastado) : null;
  const m = (n: number) => (ocultarMontos ? 'Bs •••' : formatearMonto(n));
  const nuevoGasto = () => rubro && router.push({ pathname: '/gasto', params: { obra: String(rubro.obra_id), rubro: String(rubro.id) } });

  const encabezado = (
    <EncabezadoApp
      titulo={rubro?.nombre ?? 'Rubro'}
      subtitulo={rubro ? `${textoCategoria(rubro.categoria)} · ${rubro.cantidad} ${rubro.cantidad === 1 ? 'gasto' : 'gastos'}` : undefined}
      onAtras={() => volver()}
      acciones={
        rubro && puede('editar_rubro') ? <BotonRedondo icono="create-outline" etiqueta="Editar rubro" onPress={() => router.push({ pathname: '/rubro', params: { obra: String(rubro.obra_id), id: String(rubro.id) } })} /> : undefined
      }
    />
  );

  return (
    <Pantalla encabezado={encabezado} pie={rubro ? <BotonDegradado texto="Registrar gasto en este rubro" icono="add-circle" onPress={nuevoGasto} /> : undefined}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudieron leer los gastos." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !gastos ? (
        <Cargando filas={3} />
      ) : !rubro || !d ? (
        <Aviso titulo="El rubro ya no existe" mensaje="Puede que se haya borrado." imagen={imagenes.vacios.busqueda} accion="Volver" onAccion={() => volver()} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-m">
              <View className="flex-row items-center gap-m">
                <Image source={imagenCategoria(rubro.categoria)} style={{ width: 60, height: 60 }} accessibilityIgnoresInvertColors />
                <View className="flex-1 gap-[4px]">
                  <Text className="text-[13px] text-gris">Gastado del rubro</Text>
                  <Text className="font-extra text-[22px] text-tinta" adjustsFontSizeToFit numberOfLines={1}>
                    {m(rubro.gastado)}
                  </Text>
                </View>
                <InsigniaNivel nivel={nivel} />
              </View>
              <BarraConsumo presupuesto={rubro.presupuesto} gastado={rubro.gastado} nivel={nivel} avance={rubro.avance} alto={12} />
              <View className="flex-row gap-m rounded-boton bg-fondo p-m">
                <Dato etiqueta="Presupuesto" valor={m(rubro.presupuesto)} />
                <Dato etiqueta={d.excedido ? 'Pasado' : 'Queda'} valor={m(Math.abs(d.diferencia))} color={d.excedido ? colorNivel(pal, 'sobrecosto') : undefined} />
                <Dato etiqueta="Usado" valor={`${d.porcentaje} %`} color={colorNivel(pal, nivel)} />
              </View>
              {gastoAdelantado(rubro.presupuesto, rubro.gastado, rubro.avance) && !d.excedido ? (
                <Text className="font-negrita text-[13px] text-aviso dark:text-aviso-claro">
                  El gasto va por delante del avance ({rubro.avance} %): si sigue así, el rubro terminará pasado.
                </Text>
              ) : null}
            </Hoja>
          </Aparece>

          {gastos.length === 0 ? (
            <Aparece indice={1}>
              <Aviso titulo="Todavía no hay registros" mensaje="Carga el primer gasto de este rubro con su comprobante." imagen={imagenes.vacios.gastos} accion="Registrar gasto" iconoAccion="add-circle" onAccion={nuevoGasto} />
            </Aparece>
          ) : (
            <>
              <Aparece indice={1}>
                <Hoja relleno={espacios.m} className="gap-m">
                  <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar por descripción o proveedor" />
                  <Chips<Filtro>
                    etiqueta="Filtrar gastos"
                    valor={filtro}
                    onCambiar={setFiltro}
                    opciones={[
                      { valor: 'todos', texto: 'Todos', contador: gastos.length },
                      { valor: 'con_foto', texto: 'Con foto', icono: 'camera', contador: gastos.filter((g) => g.comprobante_uri).length },
                      { valor: 'sin_foto', texto: 'Sin foto', icono: 'alert-circle', contador: gastos.filter((g) => !g.comprobante_uri).length },
                    ]}
                  />
                </Hoja>
              </Aparece>
              {lista.length === 0 ? (
                <Aviso titulo="Sin resultados" mensaje="Prueba con otra palabra o quita el filtro." imagen={imagenes.vacios.busqueda} />
              ) : (
                <ListaGastos gastos={lista.slice(0, visibles)} hoy={hoy} oculto={ocultarMontos} alCambiar={cargar} />
              )}
              {lista.length > visibles ? <VerMas restan={lista.length - visibles} tanda={TANDA} nombre={['gasto', 'gastos']} onPress={() => setVisibles((v) => v + TANDA)} /> : null}
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}
