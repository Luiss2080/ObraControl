import { useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { TextoError } from '../src/components/TextoError';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { obtenerObra } from '../src/db/obras';
import { guardarRubro, listarRubros, obtenerRubro } from '../src/db/rubros';
import { formatearMonto, montoParaCampo } from '../src/lib/format';
import { CATEGORIAS_RUBRO, validarRubro, type CategoriaRubro } from '../src/lib/obra';
import { useDiseno } from '../src/ui/diseno';
import { imagenCategoria } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

/** Alta y edición de un rubro: nombre, categoría (con su ilustración) y presupuesto. */
export default function FormularioRubro() {
  const db = useSQLiteContext();
  const { obra, id } = useLocalSearchParams<{ obra?: string; id?: string }>();
  const editando = id ? Number(id) : null;
  const { toast } = useDialogos();
  const { esTablet } = useDiseno();
  const [obraId, setObraId] = useState(obra ? Number(obra) : 0);
  const [obraNombre, setObraNombre] = useState('');
  const [otros, setOtros] = useState<string[]>([]);
  const [gastado, setGastado] = useState(0);
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState<CategoriaRubro>('obra_gruesa');
  const [presupuesto, setPresupuesto] = useState('');
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [cargado, setCargado] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void (async () => {
      let oid = obra ? Number(obra) : 0;
      if (editando) {
        const r = await obtenerRubro(db, editando);
        if (r) {
          oid = r.obra_id;
          setNombre(r.nombre);
          setCategoria(r.categoria as CategoriaRubro);
          setPresupuesto(montoParaCampo(r.presupuesto));
          setGastado(r.gastado);
        }
      }
      setObraId(oid);
      const [o, lista] = await Promise.all([obtenerObra(db, oid), listarRubros(db, oid)]);
      setObraNombre(o?.nombre ?? '');
      setOtros(lista.filter((r) => r.id !== editando).map((r) => r.nombre));
      setCargado(true);
    })();
  }, [db, obra, editando]);

  async function guardar() {
    const v = validarRubro(nombre, presupuesto || '0', otros);
    if (!v.ok) return setErrores({ [v.campo]: v.error });
    setErrores({});
    setGuardando(true);
    try {
      await guardarRubro(db, obraId, { nombre, presupuesto: v.presupuesto, categoria }, editando ?? undefined);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      volver();
    } catch (e) {
      console.error(e);
      setErrores({ general: 'No se pudo guardar. Intenta de nuevo.' });
    } finally {
      setGuardando(false);
    }
  }

  const ancho = esTablet ? '31%' : '30.5%';
  const encabezado = <EncabezadoApp titulo={editando ? 'Editar rubro' : 'Nuevo rubro'} subtitulo={obraNombre || 'Presupuesto por partida'} onAtras={() => volver()} />;

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto={editando ? 'Guardar cambios' : 'Agregar rubro'} icono="checkmark-circle" onPress={guardar} cargando={guardando} />}>
        {!cargado ? (
          <Cargando filas={2} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Rubro" />
                <Campo etiqueta="Nombre del rubro" icono="pricetag" placeholder="Ej.: Instalación eléctrica" value={nombre} onChangeText={setNombre} error={errores.nombre} maxLength={60} />
                <Campo
                  etiqueta="Presupuesto del rubro"
                  icono="cash"
                  placeholder="0,00"
                  sufijo="Bs"
                  value={presupuesto}
                  onChangeText={setPresupuesto}
                  keyboardType="decimal-pad"
                  error={errores.presupuesto}
                  ayuda={editando && gastado > 0 ? `Ya se gastó ${formatearMonto(gastado)} en este rubro. El desvío se recalcula al guardar.` : 'Puedes dejarlo en 0 y cargarlo después.'}
                />
                {errores.general ? <TextoError texto={errores.general} /> : null}
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Categoría" subtitulo="Define la ilustración y agrupa las estadísticas" />
                <View className="flex-row flex-wrap justify-between gap-y-m" accessibilityRole="radiogroup">
                  {CATEGORIAS_RUBRO.map((c) => {
                    const elegida = c.valor === categoria;
                    return (
                      <Pressable
                        key={c.valor}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: elegida }}
                        accessibilityLabel={c.texto}
                        onPress={() => setCategoria(c.valor)}
                        className={`items-center gap-[4px] rounded-boton border-2 p-s ${elegida ? 'border-marca bg-marca-suave' : 'border-linea bg-superficie'}`}
                        style={{ width: ancho }}
                      >
                        <Image source={imagenCategoria(c.valor)} style={{ width: 56, height: 56 }} accessibilityIgnoresInvertColors />
                        <Text className={`text-center text-[12.5px] ${elegida ? 'font-extra text-acento' : 'font-media text-tinta'}`} numberOfLines={1}>
                          {c.texto}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
