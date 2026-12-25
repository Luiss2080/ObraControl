import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';

import { useSesion } from '../src/auth';
import { useBorrarGasto } from '../src/components/obra/ListaGastos';
import { BarraConsumo, InsigniaNivel } from '../src/components/obra/Piezas';
import { BloqueFotos, SelectorObra, SelectorRubro } from '../src/components/obra/Selectores';
import { useFormularioGasto } from '../src/components/obra/useFormularioGasto';
import { Text } from '../src/components/Texto';
import { TextoError } from '../src/components/TextoError';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, TituloSeccion } from '../src/components/ui';
import { obtenerGasto } from '../src/db/gastos';
import { formatearMonto } from '../src/lib/format';
import { MEDIOS } from '../src/lib/obra';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';
import { volver } from '../src/lib/navegacion';

/** Alta y edición de gasto real con foto del comprobante (HU-02); muestra cómo queda el desvío (RP-01). */
export default function FormularioGasto() {
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ id?: string; obra?: string; rubro?: string }>();
  const f = useFormularioGasto(params);
  const c = f.campos;
  const { puede } = useSesion();
  const borrar = useBorrarGasto(() => volver());
  const { esTablet } = useDiseno();
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';
  const q = c.proveedor.trim().toLowerCase();
  const sugeridos = f.proveedores.filter((p) => p.toLowerCase() !== q && (!q || p.toLowerCase().includes(q))).slice(0, 5);

  const encabezado = (
    <EncabezadoApp
      titulo={f.editando ? 'Editar gasto' : 'Registrar gasto'}
      subtitulo={f.obra?.nombre ?? 'Gasto real de obra'}
      onAtras={() => volver()}
      acciones={
        f.editando && puede('borrar_gasto') ? (
          <BotonRedondo
            icono="trash-outline"
            etiqueta="Borrar gasto"
            onPress={async () => {
              const g = await obtenerGasto(db, f.editando!);
              if (g) await borrar(g);
            }}
          />
        ) : undefined
      }
    />
  );

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={f.obras?.length ? <BotonDegradado texto={f.editando ? 'Guardar cambios' : 'Guardar gasto'} icono="checkmark-circle" onPress={f.guardar} cargando={f.guardando} /> : undefined}>
        {!f.obras ? (
          <Cargando filas={3} />
        ) : f.obras.length === 0 ? (
          <Aviso titulo="No hay obras en curso" mensaje="Crea una obra (o vuelve a ponerla en curso) para cargarle gastos." imagen={imagenes.vacios.obras} accion={puede('editar_obra') ? 'Nueva obra' : undefined} onAccion={() => router.replace('/obra')} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Dónde va el gasto" />
                <SelectorObra obras={f.obras} valor={c.obraId} onCambiar={c.setObraId} />
                {f.rubros.length === 0 ? (
                  <Aviso
                    titulo="La obra no tiene rubros"
                    mensaje="Agrega al menos un rubro para cargarle gastos."
                    imagen={imagenes.vacios.rubros}
                    accion={puede('editar_rubro') ? 'Agregar rubro' : undefined}
                    onAccion={() => router.push({ pathname: '/rubro', params: { obra: String(c.obraId) } })}
                  />
                ) : (
                  <SelectorRubro rubros={f.rubros} valor={c.rubroId} onCambiar={c.setRubroId} error={f.errores.rubro} />
                )}
              </Hoja>
            </Aparece>

            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="El gasto" subtitulo={f.editando ? 'Editar un gasto recalcula el desvío.' : 'Lo que se compró o se pagó'} />
                <Campo etiqueta="Descripción" icono="document-text" placeholder="Ej.: Cemento 40 bolsas" value={c.descripcion} onChangeText={c.setDescripcion} error={f.errores.descripcion} maxLength={120} />
                <View className={fila}>
                  <View className={celda}>
                    <Campo etiqueta="Monto" icono="cash" placeholder="0,00" sufijo="Bs" value={c.monto} onChangeText={c.setMonto} keyboardType="decimal-pad" error={f.errores.monto} />
                  </View>
                  <View className={celda}>
                    <SelectorFecha etiqueta="Fecha del gasto" valor={c.fecha} onCambiar={c.setFecha} />
                    {f.errores.fecha ? <TextoError texto={f.errores.fecha} /> : null}
                  </View>
                </View>
                {f.vistaPrevia && f.rubro ? (
                  <View className="gap-s rounded-boton bg-fondo p-m" accessibilityLiveRegion="polite">
                    <View className="flex-row items-center justify-between gap-s">
                      <Text className="flex-1 text-[13px] text-gris" numberOfLines={2}>
                        {f.rubro.nombre} quedaría en {formatearMonto(f.vistaPrevia.gastado)} de {formatearMonto(f.rubro.presupuesto)} ({f.vistaPrevia.desvio.porcentaje} %)
                      </Text>
                      <InsigniaNivel nivel={f.vistaPrevia.nivel} />
                    </View>
                    <BarraConsumo presupuesto={f.rubro.presupuesto} gastado={f.vistaPrevia.gastado} nivel={f.vistaPrevia.nivel} alto={8} />
                  </View>
                ) : null}
                <View className={fila}>
                  <View className={`${celda} gap-s`}>
                    <Campo etiqueta="Proveedor" icono="storefront" placeholder="Ej.: Corralón Los Pinos" value={c.proveedor} onChangeText={c.setProveedor} autoCapitalize="words" maxLength={60} />
                    {sugeridos.length ? (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-s" keyboardShouldPersistTaps="handled">
                        {sugeridos.map((p) => (
                          <Pressable key={p} accessibilityRole="button" accessibilityLabel={`Usar proveedor ${p}`} onPress={() => c.setProveedor(p)} className="min-h-[36px] justify-center rounded-pildora bg-marca-suave px-m">
                            <Text className="font-negrita text-[12.5px] text-acento">{p}</Text>
                          </Pressable>
                        ))}
                      </ScrollView>
                    ) : null}
                  </View>
                  <View className={celda}>
                    <Campo etiqueta="Cantidad (opcional)" icono="cube" placeholder="Ej.: 40 bolsas, 6 m³" value={c.cantidad} onChangeText={c.setCantidad} maxLength={40} />
                  </View>
                </View>
                <View className="gap-s">
                  <Text className="ml-[4px] font-negrita text-[14px] text-tinta">Cómo se pagó</Text>
                  <Chips<string> etiqueta="Medio de pago" deslizable valor={c.medio} onCambiar={c.setMedio} opciones={MEDIOS.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono }))} />
                </View>
              </Hoja>
            </Aparece>

            <Aparece indice={2}>
              <Hoja relleno={espacios.xl} className="gap-m">
                <TituloSeccion titulo="Foto del comprobante" subtitulo="Factura, nota de venta o recibo. Toca la foto para ampliarla." />
                <BloqueFotos fotos={c.foto} onCambiar={c.setFoto} titulo="comprobante" />
                {f.errores.general ? <TextoError texto={f.errores.general} /> : null}
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
