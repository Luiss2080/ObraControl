import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { TextoError } from '../src/components/TextoError';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, SelectorFecha, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarObra, obtenerObra } from '../src/db/obras';
import { crearRubro } from '../src/db/rubros';
import { hoyISO, montoParaCampo } from '../src/lib/format';
import { RUBROS_SUGERIDOS, TIPOS_OBRA, validarObra, type TipoObra } from '../src/lib/obra';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

const UMBRALES = [80, 85, 90, 95] as const;

/** Alta y edición de obra: nombre, cliente, dirección, tipo, presupuesto, fechas y umbral de alerta. */
export default function FormularioObra() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = id ? Number(id) : null;
  const { toast } = useDialogos();
  const { esTablet } = useDiseno();
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';
  const [cargado, setCargado] = useState(!editando);
  const [nombre, setNombre] = useState('');
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [tipo, setTipo] = useState<TipoObra>('vivienda');
  const [presupuesto, setPresupuesto] = useState('');
  const [fecha, setFecha] = useState<string | null>(hoyISO());
  const [fechaFin, setFechaFin] = useState<string | null>(null);
  const [umbral, setUmbral] = useState(90);
  const [nota, setNota] = useState('');
  const [sugeridos, setSugeridos] = useState(true);
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!editando) return;
    void obtenerObra(db, editando).then((o) => {
      if (o) {
        setNombre(o.nombre);
        setCliente(o.cliente ?? '');
        setTelefono(o.telefono_cliente ?? '');
        setDireccion(o.direccion ?? '');
        setTipo((o.tipo as TipoObra) ?? 'vivienda');
        setPresupuesto(montoParaCampo(o.presupuesto_total));
        setFecha(o.fecha_inicio);
        setFechaFin(o.fecha_fin);
        setUmbral(o.umbral);
        setNota(o.nota ?? '');
      }
      setCargado(true);
    });
  }, [db, editando]);

  async function guardar() {
    const v = validarObra({ nombre, presupuesto: presupuesto || '0', fecha: fecha ?? '', fechaFin, cliente, umbral: String(umbral) });
    if (!v.ok) return setErrores({ [v.campo]: v.error });
    setErrores({});
    setGuardando(true);
    try {
      const datos = { nombre, presupuesto: v.presupuesto, fecha: fecha!, fechaFin, cliente, telefono, direccion, tipo, umbral: v.umbral, nota };
      const nuevo = await guardarObra(db, datos, editando ?? undefined);
      if (!editando && sugeridos) for (const r of RUBROS_SUGERIDOS) await crearRubro(db, nuevo, r.nombre, 0, r.categoria);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      if (editando) volver();
      else router.replace(`/obra/${nuevo}`);
    } catch (e) {
      console.error(e);
      setErrores({ general: 'No se pudo guardar. Intenta de nuevo.' });
    } finally {
      setGuardando(false);
    }
  }

  const encabezado = <EncabezadoApp titulo={editando ? 'Editar obra' : 'Nueva obra'} subtitulo="Datos, presupuesto y alertas" onAtras={() => volver()} />;

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto={editando ? 'Guardar cambios' : 'Crear obra'} icono="checkmark-circle" onPress={guardar} cargando={guardando} />}>
        {!cargado ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="La obra" />
                <Campo etiqueta="Nombre de la obra" icono="business" placeholder="Ej.: Casa Vargas, dos plantas" value={nombre} onChangeText={setNombre} error={errores.nombre} maxLength={80} />
                <View className="gap-s">
                  <Text className="ml-[4px] font-negrita text-[14px] text-tinta">Tipo de obra</Text>
                  <Chips<TipoObra> etiqueta="Tipo de obra" deslizable valor={tipo} onCambiar={setTipo} opciones={TIPOS_OBRA.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono }))} />
                </View>
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Cliente (dueño de la obra)" icono="person" placeholder="Ej.: Familia Vargas" value={cliente} onChangeText={setCliente} autoCapitalize="words" />
                  </View>
                  <View className={celda}>
                    <Campo etiqueta="Celular del cliente" icono="call" placeholder="Ej.: 71234567" value={telefono} onChangeText={setTelefono} keyboardType="phone-pad" />
                  </View>
                </View>
                <Campo etiqueta="Dirección" icono="location" placeholder="Barrio, calle y número" value={direccion} onChangeText={setDireccion} />
              </Hoja>
            </Aparece>

            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Presupuesto y plazo" subtitulo="El presupuesto final es la suma de los rubros" />
                <Campo
                  etiqueta="Presupuesto total estimado"
                  icono="cash"
                  placeholder="0,00"
                  sufijo="Bs"
                  value={presupuesto}
                  onChangeText={setPresupuesto}
                  keyboardType="decimal-pad"
                  error={errores.presupuesto}
                  ayuda="Se usa mientras no cargues el presupuesto de cada rubro."
                />
                <View className={fila}>
                  <View className={celda}>
                    <SelectorFecha etiqueta="Inicio de obra" valor={fecha} onCambiar={setFecha} maximo="2100-12-31" />
                    {errores.fecha ? <TextoError texto={errores.fecha} /> : null}
                  </View>
                  <View className={celda}>
                    <SelectorFecha etiqueta="Entrega prevista" valor={fechaFin} onCambiar={setFechaFin} maximo="2100-12-31" minimo={fecha ?? undefined} opcional />
                    {errores.fechaFin ? <TextoError texto={errores.fechaFin} /> : null}
                  </View>
                </View>
                <View className="gap-s">
                  <Text className="ml-[4px] font-negrita text-[14px] text-tinta">Avisar cuando un rubro llegue al</Text>
                  <Chips<number> etiqueta="Umbral de alerta" valor={umbral} onCambiar={setUmbral} opciones={UMBRALES.map((u) => ({ valor: u, texto: `${u} %` }))} />
                </View>
                <Campo etiqueta="Nota interna" icono="create" placeholder="Opcional: acuerdos, horarios, accesos" value={nota} onChangeText={setNota} multiline maxLength={300} />
                {!editando ? (
                  <Interruptor
                    icono="list"
                    texto="Crear rubros sugeridos"
                    detalle="Obra gruesa, eléctrica, sanitaria, revoques, pintura y mano de obra (con monto 0 para que les pongas el presupuesto)"
                    valor={sugeridos}
                    onCambiar={setSugeridos}
                  />
                ) : null}
                {errores.general ? <TextoError texto={errores.general} /> : null}
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
