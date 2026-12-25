import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Miniatura } from '../src/components/obra/Piezas';
import { SelectorObra } from '../src/components/obra/Selectores';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../src/components/ui';
import { borrarAvance, listarAvances, type Avance } from '../src/db/avances';
import { listarObras, type ObraConTotales } from '../src/db/obras';
import { tituloDia } from '../src/lib/fechas';
import { borrarFotos } from '../src/lib/fotos';
import { hoyISO } from '../src/lib/format';
import { MENSAJE_SIN_AVANCES, semanaDe } from '../src/lib/reporte';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

/** HU-03: línea de tiempo del avance de una obra, con sus fotos. */
export default function LineaDeTiempo() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const params = useLocalSearchParams<{ obra?: string }>();
  const { puede } = useSesion();
  const { confirmar, toast } = useDialogos();
  const [obras, setObras] = useState<ObraConTotales[] | null>(null);
  const [obraId, setObraId] = useState<number | null>(params.obra ? Number(params.obra) : null);
  const [avances, setAvances] = useState<Avance[] | null>(null);
  const [alcance, setAlcance] = useState<'todo' | 'obra' | 'rubros'>('todo');
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const l = await listarObras(db);
    setObras(l);
    const id = obraId ?? l.find((o) => o.estado === 'en_curso')?.id ?? l[0]?.id ?? null;
    if (id !== obraId) setObraId(id);
    setAvances(id ? await listarAvances(db, id) : []);
  }, [db, obraId]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  async function borrar(a: Avance) {
    const ok = await confirmar({ titulo: 'Borrar avance', mensaje: `¿Seguro que quieres borrar el avance del ${tituloDia(a.fecha, hoy).toLowerCase()}? Se borran sus ${a.fotos.length} fotos. Esta acción no se puede deshacer.`, icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true });
    if (!ok) return;
    borrarFotos(await borrarAvance(db, a.id));
    toast({ texto: 'Avance borrado', icono: 'trash' });
    void cargar();
  }

  const obra = obras?.find((o) => o.id === obraId);
  const lista = (avances ?? []).filter((a) => alcance === 'todo' || (alcance === 'obra') === (a.rubro_id == null));
  const semana = semanaDe(hoy);
  const sinSemana = obra?.estado === 'en_curso' && !(avances ?? []).some((a) => a.fecha >= semana.desde);
  const encabezado = <EncabezadoApp titulo="Avance de obra" subtitulo={obra?.nombre ?? 'Línea de tiempo'} onAtras={() => volver()} />;

  return (
    <Pantalla encabezado={encabezado} pie={obraId ? <BotonDegradado texto="Registrar avance" icono="add-circle" onPress={() => router.push({ pathname: '/avance', params: { obra: String(obraId) } })} /> : undefined}>
      {!obras || !avances ? (
        <Cargando filas={3} />
      ) : obras.length === 0 ? (
        <Aviso titulo="Todavía no hay obras" mensaje="Crea una obra para registrar su avance." imagen={imagenes.vacios.obras} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.m} className="gap-m">
              <SelectorObra obras={obras} valor={obraId} onCambiar={(id) => setObraId(id)} />
              <Chips
                etiqueta="Alcance"
                valor={alcance}
                onCambiar={setAlcance}
                opciones={[
                  { valor: 'todo', texto: 'Todo', contador: avances.length },
                  { valor: 'obra', texto: 'Obra completa', contador: avances.filter((a) => a.rubro_id == null).length },
                  { valor: 'rubros', texto: 'Por rubro', contador: avances.filter((a) => a.rubro_id != null).length },
                ]}
              />
            </Hoja>
          </Aparece>
          {sinSemana ? (
            <View className="flex-row items-center gap-s rounded-boton bg-aviso-suave p-m" accessibilityLiveRegion="polite">
              <Ionicons name="calendar" size={20} color={pal.aviso} />
              <Text className="flex-1 font-negrita text-[13.5px] text-tinta">{MENSAJE_SIN_AVANCES} El reporte del cliente lo va a indicar.</Text>
            </View>
          ) : null}
          {lista.length === 0 ? (
            <Aviso titulo="Todavía no hay registros" mensaje="Registra el porcentaje, una nota y fotos: quedan fechados en esta línea de tiempo." imagen={imagenes.vacios.avances} />
          ) : (
            <View>
              {lista.map((a, i) => (
                <Aparece key={a.id} indice={Math.min(i, 6)} className="flex-row gap-m">
                  <View className="w-[28px] items-center">
                    <View className="mt-[18px] h-[18px] w-[18px] rounded-pildora border-4 border-marca-suave bg-marca" />
                    {i < lista.length - 1 ? <View className="w-[3px] flex-1 bg-linea" /> : null}
                  </View>
                  <View className="flex-1 pb-m">
                    <Hoja relleno={espacios.l} className="gap-s">
                      <View className="flex-row items-center gap-s">
                        <View className="flex-1">
                          <Text className="font-extra text-[13px] text-gris">{tituloDia(a.fecha, hoy)}</Text>
                          <Text className="font-extra text-[17px] text-tinta">
                            {a.porcentaje} % · {a.rubro ?? 'Obra completa'}
                          </Text>
                        </View>
                        {puede('borrar_gasto') ? (
                          <Pressable accessibilityRole="button" accessibilityLabel="Borrar avance" onPress={() => void borrar(a)} hitSlop={8} className="h-11 w-11 items-center justify-center rounded-pildora bg-fondo">
                            <Ionicons name="trash-outline" size={19} color={pal.peligro} />
                          </Pressable>
                        ) : null}
                      </View>
                      <View className="h-[8px] overflow-hidden rounded-pildora bg-fondo">
                        <View className="h-full rounded-pildora bg-marca" style={{ width: `${Math.min(100, a.porcentaje)}%` }} />
                      </View>
                      {a.nota ? <Text className="text-[14px] leading-[20px] text-tinta">{a.nota}</Text> : null}
                      {a.fotos.length ? (
                        <View className="flex-row flex-wrap gap-s">
                          {a.fotos.map((f, j) => (
                            <Miniatura key={`${a.id}-${j}`} uri={f} tamano={84} titulo={`foto ${j + 1} del avance`} />
                          ))}
                        </View>
                      ) : null}
                      {a.registrado_por ? <Text className="text-[12px] text-gris">Registró {a.registrado_por}</Text> : null}
                    </Hoja>
                  </View>
                </Aparece>
              ))}
            </View>
          )}
        </>
      )}
    </Pantalla>
  );
}
