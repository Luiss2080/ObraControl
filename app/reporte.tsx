import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, View } from 'react-native';

import { BarraConsumo, colorNivel, Dato, InsigniaNivel, Miniatura } from '../src/components/obra/Piezas';
import { SelectorObra } from '../src/components/obra/Selectores';
import { useExportarCsv } from '../src/components/obra/useAccionesObra';
import { usePdfReporte } from '../src/components/obra/usePdfReporte';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, TituloSeccion } from '../src/components/ui';
import { listarObras, type ObraConTotales } from '../src/db/obras';
import { datosReporte } from '../src/db/reportes';
import { fechaCorta, mesCorto } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { MENSAJE_SIN_AVANCES, ultimasSemanas, type Reporte } from '../src/lib/reporte';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

const SEMANAS = ultimasSemanas(hoyISO(), 8);
const etiquetaSemana = (s: { desde: string; hasta: string }, i: number) => (i === 0 ? 'Esta semana' : i === 1 ? 'La anterior' : `${Number(s.desde.slice(8))} ${mesCorto(s.desde)}`);

/** HU-04: vista previa del reporte semanal y compartir en PDF; HU-05: exportar CSV. */
export default function VistaReporte() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const params = useLocalSearchParams<{ obra?: string }>();
  const { esTablet } = useDiseno();
  const pdf = usePdfReporte();
  const exportar = useExportarCsv();
  const [obras, setObras] = useState<ObraConTotales[] | null>(null);
  const [obraId, setObraId] = useState<number | null>(params.obra ? Number(params.obra) : null);
  const [semana, setSemana] = useState(0);
  const [datos, setDatos] = useState<{ obra: ObraConTotales; reporte: Reporte } | null>(null);
  const [notas, setNotas] = useState('');
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState(false);

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const l = await listarObras(db);
      setObras(l);
      const id = obraId ?? l.find((o) => o.estado === 'en_curso')?.id ?? l[0]?.id ?? null;
      if (id !== obraId) setObraId(id);
      if (!id) return setDatos(null);
      setDatos(await datosReporte(db, id, SEMANAS[semana].desde, SEMANAS[semana].hasta));
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, obraId, semana]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function compartir() {
    if (!datos) return;
    setGenerando(true);
    await pdf(datos.obra, datos.reporte, notas);
    setGenerando(false);
  }

  const r = datos?.reporte;
  const encabezado = <EncabezadoApp titulo="Reporte semanal" subtitulo={r ? `${fechaCorta(r.desde)} al ${fechaCorta(r.hasta)}` : 'Para el cliente'} onAtras={() => volver()} />;
  const pie = datos ? (
    <View className="flex-row gap-s">
      <BotonDegradado className="flex-[1.4]" texto="Compartir PDF" icono="share-social" onPress={() => void compartir()} cargando={generando} />
      <BotonDegradado className="flex-1" variante="contorno" texto="CSV" icono="download" onPress={() => void exportar(datos.obra.id, datos.obra.nombre)} />
    </View>
  ) : undefined;

  return (
    <Pantalla encabezado={encabezado} pie={pie}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="No se pudo armar el reporte." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !obras ? (
        <Cargando filas={3} />
      ) : obras.length === 0 ? (
        <Aviso titulo="Todavía no hay obras" mensaje="El reporte se arma con los gastos y avances de una obra." imagen={imagenes.vacios.reporte} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.m} className="gap-m">
              <SelectorObra obras={obras} valor={obraId} onCambiar={setObraId} />
              <Chips<number> etiqueta="Semana del reporte" deslizable valor={semana} onCambiar={setSemana} opciones={SEMANAS.map((s, i) => ({ valor: i, texto: etiquetaSemana(s, i) }))} />
            </Hoja>
          </Aparece>
          {!datos || !r ? (
            <Cargando filas={2} />
          ) : (
            <>
              <Aparece indice={1}>
                <Hoja relleno={espacios.xl} curva className="gap-m">
                  <View className="flex-row items-center gap-m">
                    <Image source={imagenes.ilustraciones.pdf} style={{ width: 88, height: 56 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                    <View className="flex-1">
                      <Text className="font-extra text-[18px] text-tinta" numberOfLines={2}>
                        {datos.obra.nombre}
                      </Text>
                      <Text className="text-[13px] text-gris">{datos.obra.cliente ?? 'Sin cliente'}</Text>
                      {/* La insignia va bajo el nombre para que este no se corte en celular. */}
                      <View className="flex-row mt-[6px]">
                        <InsigniaNivel nivel={r.nivel} />
                      </View>
                    </View>
                  </View>
                  <BarraConsumo presupuesto={r.presupuesto} gastado={r.gastado} nivel={r.nivel} avance={r.avance} alto={12} />
                  <View className={esTablet ? 'flex-row gap-m' : 'gap-m'}>
                    <View className="flex-1 flex-row gap-m rounded-boton bg-fondo p-m">
                      <Dato etiqueta="Avance" valor={r.avance != null ? `${r.avance} %` : 'Sin dato'} />
                      <Dato etiqueta="En la semana" valor={r.avanceSemana != null ? `${r.avanceSemana >= 0 ? '+' : ''}${r.avanceSemana} %` : 'Sin cambio'} />
                    </View>
                    <View className="flex-1 flex-row gap-m rounded-boton bg-fondo p-m">
                      <Dato etiqueta="Gastado semana" valor={formatearMonto(r.gastadoSemana)} />
                      <Dato etiqueta="Acumulado" valor={`${r.porcentaje} %`} color={colorNivel(pal, r.nivel)} />
                    </View>
                  </View>
                </Hoja>
              </Aparece>

              <Aparece indice={2} className="gap-m">
                <TituloSeccion titulo="Avances de la semana" subtitulo={`${r.fotos.length} fotos`} />
                {r.sinAvances ? (
                  <View className="flex-row items-center gap-s rounded-boton bg-aviso-suave p-m">
                    <Ionicons name="calendar" size={20} color={pal.aviso} />
                    <Text className="flex-1 font-negrita text-[13.5px] text-tinta">{MENSAJE_SIN_AVANCES} Así va a salir en el PDF.</Text>
                  </View>
                ) : (
                  <Hoja relleno={espacios.l} className="gap-m">
                    {r.avances.map((a, i) => (
                      <View key={`${a.fecha}-${i}`} className="gap-s">
                        {i > 0 ? <Separador /> : null}
                        <Text className="font-extra text-[14.5px] text-tinta">
                          {fechaCorta(a.fecha)} · {a.porcentaje} % · {a.rubro ?? 'Obra completa'}
                        </Text>
                        {a.nota ? <Text className="text-[13.5px] text-gris">{a.nota}</Text> : null}
                        {a.fotos.length ? (
                          <View className="flex-row flex-wrap gap-s">
                            {a.fotos.map((f, j) => (
                              <Miniatura key={j} uri={f} tamano={72} titulo={`foto del avance del ${fechaCorta(a.fecha)}`} />
                            ))}
                          </View>
                        ) : null}
                      </View>
                    ))}
                  </Hoja>
                )}
              </Aparece>

              <Aparece indice={3} className="gap-m">
                <TituloSeccion titulo="Desvío por rubro" subtitulo="Acumulado hasta el domingo de la semana" />
                {r.rubros.length === 0 ? (
                  <Aviso titulo="Sin rubros" mensaje="La obra todavía no tiene rubros con presupuesto." imagen={imagenes.vacios.rubros} />
                ) : (
                  <Hoja relleno={espacios.l} className="gap-m">
                    {r.rubros.map((f, i) => (
                      <View key={`${f.nombre}-${i}`} className="gap-[6px]">
                        <View className="flex-row items-center gap-s">
                          <Text className="flex-1 font-extra text-[14px] text-tinta" numberOfLines={1}>
                            {f.nombre}
                          </Text>
                          <Text className="font-extra text-[13.5px]" style={{ color: colorNivel(pal, f.nivel) }}>
                            {f.porcentaje} %
                          </Text>
                        </View>
                        <BarraConsumo presupuesto={f.presupuesto} gastado={f.gastado} nivel={f.nivel} avance={f.avance} alto={7} />
                        <Text className="text-[12px] text-gris">
                          {formatearMonto(f.gastado)} de {formatearMonto(f.presupuesto)} · semana {formatearMonto(f.semana)}
                        </Text>
                      </View>
                    ))}
                  </Hoja>
                )}
              </Aparece>

              <Aparece indice={4}>
                <Hoja relleno={espacios.xl} className="gap-m">
                  <TituloSeccion titulo="Notas para el cliente" subtitulo="Opcional: van al final del PDF" />
                  <Campo etiqueta="Notas" icono="chatbox-ellipses" placeholder="Ej.: La próxima semana se coloca el techo" value={notas} onChangeText={setNotas} multiline maxLength={500} />
                  <Text className="text-[12.5px] text-gris">
                    {r.gastosSemana.length} gastos en la semana, {r.comprobantes} con foto del comprobante.
                  </Text>
                </Hoja>
              </Aparece>
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}
