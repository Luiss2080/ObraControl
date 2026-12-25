import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { colorNivel } from '../src/components/obra/Piezas';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraRanking, BarrasDobles, Cargando, Chips, ContadorMonto, Dona, EncabezadoApp, Hoja, IconoMarca, Leyenda, Pantalla, Pulsa, TituloSeccion } from '../src/components/ui';
import { estadisticas, type Estadisticas as Datos } from '../src/db/reportes';
import { calcularDesvio, nivelDesvio } from '../src/lib/desvio';
import { inicioMes, mesCorto, nombreMes, sumarMeses } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../src/lib/format';
import { textoCategoria, textoMedio } from '../src/lib/obra';
import { colores } from '../src/theme';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

const COLORES = ['#A16207', '#0EA5E9', '#8B5CF6', '#F97316', '#14B8A6', '#EC4899', '#64748B', '#84CC16', '#EAB308'];

/** Estadísticas: gasto por mes, por categoría de rubro, por medio de pago y desvío de cada obra. */
export default function Estadisticas() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet, anchoUtil } = useDiseno();
  const [rango, setRango] = useState<3 | 6 | 12>(6);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();
  const desde = sumarMeses(inicioMes(hoy), -(rango - 1));

  const cargar = useCallback(async () => setDatos(await estadisticas(db, sumarMeses(inicioMes(hoyISO()), -(rango - 1)))), [db, rango]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  // Serie completa de meses (los meses sin gastos van en cero).
  const meses = Array.from({ length: rango }, (_, i) => sumarMeses(desde, i).slice(0, 7)).map((m) => {
    const d = datos?.porMes.find((x) => x.mes === m);
    return { mes: `${m}-01`, total: d?.total ?? 0, conFoto: d?.conFoto ?? 0 };
  });
  const totalPeriodo = meses.reduce((s, m) => s + m.total, 0);
  const conFoto = meses.reduce((s, m) => s + m.conFoto, 0);
  const presupuesto = datos?.porObra.reduce((s, o) => s + o.presupuesto, 0) ?? 0;
  const gastado = datos?.porObra.reduce((s, o) => s + o.gastado, 0) ?? 0;
  const obras = [...(datos?.porObra ?? [])].sort((a, b) => calcularDesvio(b.presupuesto, b.gastado).porcentaje - calcularDesvio(a.presupuesto, a.gastado).porcentaje);
  const mitad = esTablet ? anchoCelda(anchoUtil, 2) : undefined;
  const encabezado = <EncabezadoApp titulo="Estadísticas" subtitulo="En qué se va el dinero de las obras" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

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
      <Aparece>
        <Hoja relleno={12}>
          <Chips<3 | 6 | 12> etiqueta="Período" valor={rango} onCambiar={setRango} opciones={[{ valor: 3, texto: '3 meses' }, { valor: 6, texto: '6 meses' }, { valor: 12, texto: '12 meses' }]} />
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={4} />
      ) : datos.porObra.length === 0 ? (
        <Aviso titulo="Todavía no hay datos" mensaje="Cuando cargues obras y gastos, aquí verás en qué se va el dinero." imagen={imagenes.vacios.reporte} accion="Nueva obra" iconoAccion="add-circle" onAccion={() => router.push('/obra')} />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-m">
            <Resumen indice={0} icono="cash" etiqueta={`Gastado en ${rango} meses`} valor={totalPeriodo} />
            <Resumen indice={1} icono="wallet" etiqueta="Presupuesto de todas las obras" valor={presupuesto} oscuro />
            <Resumen indice={2} icono="pie-chart" etiqueta="Usado del presupuesto total" texto={`${calcularDesvio(presupuesto, gastado).porcentaje} %`} />
            <Resumen indice={3} icono="camera" etiqueta="Del gasto con comprobante" texto={totalPeriodo ? `${Math.round((conFoto / totalPeriodo) * 100)} %` : 'Sin gastos'} oscuro />
          </View>

          <Aparece indice={2}>
            <Hoja className="gap-m">
              <TituloSeccion titulo="Gasto por mes" subtitulo={`De ${nombreMes(meses[0].mes)} a hoy`} />
              <BarrasDobles
                datos={meses.map((m) => ({ etiqueta: mesCorto(m.mes), a: m.total, b: m.conFoto, resaltada: m.mes.slice(0, 7) === hoy.slice(0, 7) }))}
                colorA={colores.claro}
                colorB={colores.primario}
                describir={(d) => `${d.etiqueta}: gastado ${formatearMonto(d.a)}, con comprobante ${formatearMonto(d.b)}`}
                alto={esTablet ? 200 : 150}
              />
              <View className="flex-row flex-wrap justify-center gap-l">
                <Leyenda color={colores.claro} texto={`Gastado ${montoCorto(totalPeriodo)}`} />
                <Leyenda color={colores.primario} texto={`Con comprobante ${montoCorto(conFoto)}`} />
              </View>
            </Hoja>
          </Aparece>

          <View className={esTablet ? 'flex-row gap-l' : 'gap-l'}>
            <Aparece indice={3} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m" curva>
                <TituloSeccion titulo="Por categoría" subtitulo="Todo el gasto registrado" />
                {datos.porCategoria.length === 0 ? (
                  <Text className="text-[14px] text-gris">Todavía no hay gastos.</Text>
                ) : (
                  <>
                    <View className="items-center">
                      <Dona centro={montoCorto(gastado)} subtitulo="gastado" porciones={datos.porCategoria.map((c, i) => ({ clave: c.categoria, texto: textoCategoria(c.categoria), valor: c.total, color: COLORES[i % COLORES.length] }))} />
                    </View>
                    {datos.porCategoria.map((c, i) => (
                      <View key={c.categoria} className="flex-row items-center justify-between">
                        <Leyenda color={COLORES[i % COLORES.length]} texto={textoCategoria(c.categoria)} />
                        <Text className="font-extra text-[14px] text-tinta">{formatearMonto(c.total)}</Text>
                      </View>
                    ))}
                  </>
                )}
              </Hoja>
            </Aparece>

            <Aparece indice={4} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Desvío por obra" subtitulo="De la más pasada a la más holgada" />
                {obras.map((o, i) => {
                  const d = calcularDesvio(o.presupuesto, o.gastado);
                  const color = colorNivel(pal, nivelDesvio(o.presupuesto, o.gastado));
                  return (
                    <Pulsa key={o.id} onPress={() => router.push(`/obra/${o.id}`)} accessibilityLabel={`${o.nombre}: ${d.porcentaje} % del presupuesto`} className="gap-[6px]">
                      <View className="flex-row items-center gap-m">
                        <Text className="flex-1 font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                          {o.nombre}
                        </Text>
                        <Text className="font-extra text-[14.5px]" style={{ color }}>
                          {d.porcentaje} %
                        </Text>
                      </View>
                      <BarraRanking fraccion={Math.min(1, d.porcentaje / 100)} retraso={i * 80} color={color} />
                      <Text className="text-[12px] text-gris">
                        {formatearMonto(o.gastado)} de {formatearMonto(o.presupuesto)}
                      </Text>
                    </Pulsa>
                  );
                })}
              </Hoja>
            </Aparece>
          </View>

          {datos.porMedio.length ? (
            <Aparece indice={5}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Cómo se pagó" subtitulo="Por medio de pago" />
                {datos.porMedio.map((m, i) => (
                  <View key={m.medio} className="gap-[6px]" accessible accessibilityLabel={`${textoMedio(m.medio)}: ${formatearMonto(m.total)}`}>
                    <View className="flex-row justify-between">
                      <Text className="font-negrita text-[14px] text-tinta">{textoMedio(m.medio)}</Text>
                      <Text className="font-extra text-[14px] text-tinta">{formatearMonto(m.total)}</Text>
                    </View>
                    <BarraRanking fraccion={m.total / datos.porMedio[0].total} retraso={i * 80} color={colores.claro} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}

function Resumen({ indice, icono, etiqueta, valor, texto, oscuro }: { indice: number; icono: 'cash' | 'wallet' | 'pie-chart' | 'camera'; etiqueta: string; valor?: number; texto?: string; oscuro?: boolean }) {
  const { esTablet, anchoUtil } = useDiseno();
  const ancho = anchoCelda(anchoUtil, esTablet ? 4 : 2, 12);
  return (
    <Aparece indice={indice} style={{ width: ancho }}>
      <Hoja className="gap-s" relleno={14}>
        <IconoMarca icono={icono} tamano={40} variante={oscuro ? 'oscuro' : 'marca'} />
        {valor != null ? <ContadorMonto valor={valor} className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit /> : <Text className="font-extra text-[18px] text-tinta">{texto}</Text>}
        <Text className="text-[12.5px] text-gris" numberOfLines={2}>
          {etiqueta}
        </Text>
      </Hoja>
    </Aparece>
  );
}
