import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { useSesion } from '../src/auth';
import { BloqueFotos, SelectorObra } from '../src/components/obra/Selectores';
import { Text } from '../src/components/Texto';
import { TextoError } from '../src/components/TextoError';
import { Aparece, Aviso, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarAvance, ultimoPorcentaje } from '../src/db/avances';
import { listarObras, type ObraConTotales } from '../src/db/obras';
import { listarRubros, type Rubro } from '../src/db/rubros';
import { hoyISO } from '../src/lib/format';
import { MENSAJE_PORCENTAJE, validarAvance } from '../src/lib/obra';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** HU-03: registra porcentaje, nota y fotos; queda una entrada fechada (RP-03: de 0 a 100). */
export default function RegistrarAvance() {
  const db = useSQLiteContext();
  const pal = usePaleta();
  const params = useLocalSearchParams<{ obra?: string; rubro?: string }>();
  const { usuario } = useSesion();
  const { confirmar, toast } = useDialogos();
  const [obras, setObras] = useState<ObraConTotales[] | null>(null);
  const [rubros, setRubros] = useState<Rubro[]>([]);
  const [obraId, setObraId] = useState<number | null>(params.obra ? Number(params.obra) : null);
  const [rubroId, setRubroId] = useState<number>(params.rubro ? Number(params.rubro) : 0);
  const [anterior, setAnterior] = useState<number | null>(null);
  const [porcentaje, setPorcentaje] = useState('');
  const [fecha, setFecha] = useState<string | null>(hoyISO());
  const [nota, setNota] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void listarObras(db, { estado: 'en_curso' }).then((l) => {
      setObras(l);
      setObraId((a) => a ?? l[0]?.id ?? null);
    });
  }, [db]);

  useEffect(() => {
    if (!obraId) return;
    void listarRubros(db, obraId).then(setRubros);
  }, [db, obraId]);

  useEffect(() => {
    if (!obraId) return;
    void ultimoPorcentaje(db, obraId, rubroId || null).then((p) => {
      setAnterior(p);
      setPorcentaje(p != null ? String(p).replace('.', ',') : '');
    });
  }, [db, obraId, rubroId]);

  const valor = Number(porcentaje.replace(',', '.'));
  const mover = (d: number) => setPorcentaje(String(Math.max(0, Math.min(100, Math.round((Number.isFinite(valor) ? valor : 0) + d)))));

  async function guardar() {
    const v = validarAvance(porcentaje, nota);
    if (!v.ok) return setErrores({ [v.campo]: v.error });
    if (!obraId || !fecha) return setErrores({ general: 'Elige la obra y la fecha' });
    if (anterior != null && v.porcentaje < anterior) {
      const ok = await confirmar({ titulo: 'El avance baja', mensaje: `El último registro era ${anterior} % y ahora pones ${v.porcentaje} %. ¿Hubo que rehacer algo? Guarda solo si es correcto.`, icono: 'trending-down', textoAceptar: 'Guardar igual' });
      if (!ok) return;
    }
    setErrores({});
    setGuardando(true);
    try {
      await guardarAvance(db, { obraId, rubroId: rubroId || null, fecha, porcentaje: v.porcentaje, nota, fotos, autor: usuario?.nombre ?? null });
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      router.back();
    } catch (e) {
      console.error(e);
      setErrores({ general: 'No se pudo guardar. Intenta de nuevo.' });
    } finally {
      setGuardando(false);
    }
  }

  const pct = Number.isFinite(valor) ? Math.min(100, Math.max(0, valor)) : 0;
  const encabezado = <EncabezadoApp titulo="Registrar avance" subtitulo={obras?.find((o) => o.id === obraId)?.nombre ?? 'Porcentaje, nota y fotos'} onAtras={() => router.back()} />;

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={obras?.length ? <BotonDegradado texto="Guardar avance" icono="checkmark-circle" onPress={guardar} cargando={guardando} /> : undefined}>
        {!obras ? (
          <Cargando filas={3} />
        ) : obras.length === 0 ? (
          <Aviso titulo="No hay obras en curso" mensaje="El avance se registra en obras en curso." imagen={imagenes.vacios.obras} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="De qué es el avance" />
                <SelectorObra obras={obras} valor={obraId} onCambiar={(id) => (setObraId(id), setRubroId(0))} />
                <Chips<number>
                  etiqueta="Alcance del avance"
                  deslizable
                  valor={rubroId}
                  onCambiar={setRubroId}
                  opciones={[{ valor: 0, texto: 'Obra completa', icono: 'business' }, ...rubros.map((r) => ({ valor: r.id, texto: r.nombre }))]}
                />
              </Hoja>
            </Aparece>

            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <View className="flex-row items-center gap-m">
                  <Image source={imagenes.ilustraciones.avance} style={{ width: 96, height: 60 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                  <View className="flex-1">
                    <TituloSeccion titulo="Porcentaje" subtitulo={anterior != null ? `El último registro fue ${anterior} %` : 'Primer avance de este alcance'} />
                  </View>
                </View>
                <View className="flex-row items-center gap-m">
                  <Pressable accessibilityRole="button" accessibilityLabel="Restar 5 %" onPress={() => mover(-5)} className="h-12 w-12 items-center justify-center rounded-pildora bg-marca-suave">
                    <Ionicons name="remove" size={24} color={pal.acento} />
                  </Pressable>
                  <View className="flex-1">
                    <Campo etiqueta="Avance" icono="trending-up" placeholder="0 a 100" sufijo="%" value={porcentaje} onChangeText={setPorcentaje} keyboardType="decimal-pad" error={errores.porcentaje} ayuda={errores.porcentaje ? undefined : MENSAJE_PORCENTAJE} />
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel="Sumar 5 %" onPress={() => mover(5)} className="h-12 w-12 items-center justify-center rounded-pildora bg-marca-suave">
                    <Ionicons name="add" size={24} color={pal.acento} />
                  </Pressable>
                </View>
                <View className="h-[12px] overflow-hidden rounded-pildora bg-fondo" accessibilityRole="progressbar" accessibilityLabel={`${pct} %`}>
                  <View className="h-full rounded-pildora bg-marca" style={{ width: `${pct}%` }} />
                </View>
                <Chips<string> etiqueta="Porcentajes rápidos" valor={porcentaje} onCambiar={setPorcentaje} opciones={['25', '50', '75', '100'].map((v) => ({ valor: v, texto: `${v} %` }))} />
                <SelectorFecha etiqueta="Fecha del avance" valor={fecha} onCambiar={setFecha} />
                <Campo etiqueta="Qué se hizo" icono="create" placeholder="Ej.: Vaciado de losa de entrepiso" value={nota} onChangeText={setNota} error={errores.nota} multiline maxLength={500} />
              </Hoja>
            </Aparece>

            <Aparece indice={2}>
              <Hoja relleno={espacios.xl} className="gap-m">
                <TituloSeccion titulo="Fotos del avance" subtitulo="Salen en el reporte semanal del cliente" />
                <BloqueFotos fotos={fotos} onCambiar={setFotos} maximo={6} titulo="foto del avance" />
                {errores.general ? <TextoError texto={errores.general} /> : null}
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
