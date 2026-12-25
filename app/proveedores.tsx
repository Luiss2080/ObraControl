import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraRanking, Buscador, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador } from '../src/components/ui';
import { totalesPorProveedor, type Proveedor } from '../src/db/gastos';
import { obtenerObra } from '../src/db/obras';
import { fechaAmigable } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

/** Totales por proveedor (de todas las obras o de una), ordenados de mayor a menor. */
export default function Proveedores() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const { obra } = useLocalSearchParams<{ obra?: string }>();
  const obraId = obra ? Number(obra) : null;
  const { ocultarMontos } = usePreferencias();
  const [lista, setLista] = useState<Proveedor[] | null>(null);
  const [nombreObra, setNombreObra] = useState<string | null>(null);
  const [buscar, setBuscar] = useState('');
  const hoy = hoyISO();

  useFocusEffect(
    useCallback(() => {
      void totalesPorProveedor(db, obraId).then(setLista);
      if (obraId) void obtenerObra(db, obraId).then((o) => setNombreObra(o?.nombre ?? null));
    }, [db, obraId]),
  );

  const q = buscar.trim().toLowerCase();
  const visibles = (lista ?? []).filter((p) => !q || p.proveedor.toLowerCase().includes(q));
  const maximo = Math.max(1, ...(lista ?? []).map((p) => p.total));
  const encabezado = <EncabezadoApp titulo="Proveedores" subtitulo={nombreObra ?? 'Cuánto se le compró a cada uno'} onAtras={() => volver()} />;

  return (
    <Pantalla encabezado={encabezado}>
      {!lista ? (
        <Cargando filas={4} />
      ) : lista.length === 0 ? (
        <Aviso titulo="Todavía no hay proveedores" mensaje="Escribe el proveedor al cargar cada gasto y aquí verás cuánto le compraste." imagen={imagenes.vacios.proveedores} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.m}>
              <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar proveedor" />
            </Hoja>
          </Aparece>
          {visibles.length === 0 ? (
            <Aviso titulo="Sin resultados" mensaje="Prueba con otro nombre." imagen={imagenes.vacios.busqueda} />
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.m}>
                {visibles.map((p, i) => (
                  <View key={p.proveedor}>
                    {i > 0 ? <Separador /> : null}
                    <Pulsa
                      accessibilityLabel={`${p.proveedor}: ${formatearMonto(p.total)} en ${p.cantidad} gastos. Ver sus gastos`}
                      onPress={() => router.push({ pathname: '/gastos', params: { buscar: p.proveedor } })}
                      className="gap-s py-m"
                    >
                      <View className="flex-row items-center gap-m">
                        <View className="h-11 w-11 items-center justify-center rounded-icono bg-marca-suave">
                          <Ionicons name="storefront" size={20} color={pal.acento} />
                        </View>
                        <View className="flex-1">
                          <Text className="font-extra text-[15px] text-tinta" numberOfLines={1}>
                            {p.proveedor}
                          </Text>
                          <Text className="text-[12.5px] text-gris" numberOfLines={1}>
                            {p.cantidad} {p.cantidad === 1 ? 'gasto' : 'gastos'} · {p.obras} {p.obras === 1 ? 'obra' : 'obras'} · último {fechaAmigable(p.ultimo, hoy)}
                          </Text>
                        </View>
                        <Text className="font-extra text-[15px] text-tinta">{ocultarMontos ? 'Bs •••' : formatearMonto(p.total)}</Text>
                      </View>
                      <BarraRanking fraccion={p.total / maximo} color={pal.acento} retraso={i * 60} />
                    </Pulsa>
                  </View>
                ))}
              </Hoja>
            </Aparece>
          )}
        </>
      )}
    </Pantalla>
  );
}
