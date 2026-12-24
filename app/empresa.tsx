import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { leerNegocio, guardarNegocio, type Negocio } from '../src/db/negocio';
import { compartirPdf, elegirLogo, imagenParaPdf } from '../src/lib/archivos';
import { listarObras } from '../src/db/obras';
import { datosReporte } from '../src/db/reportes';
import { htmlReporte } from '../src/lib/documentos';
import { hoyISO } from '../src/lib/format';
import { semanaDe } from '../src/lib/reporte';
import { validarNombre } from '../src/lib/validacion';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';
import { espacios } from '../src/ui/tokens';

/** Datos de la empresa constructora para el encabezado del reporte PDF: nombre, logo, teléfono y dirección. */
export default function DatosEmpresa() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { avisar, toast } = useDialogos();
  const [n, setN] = useState<Negocio | null>(null);
  const [errores, setErrores] = useState<{ nombre?: string; telefono?: string }>({});
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    void leerNegocio(db).then(setN);
  }, [db]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ajustes'));
  const cambiar = (p: Partial<Negocio>) => setN((x) => (x ? { ...x, ...p } : x));

  async function logo() {
    try {
      const uri = await elegirLogo();
      if (uri) cambiar({ logo: uri });
    } catch (e) {
      void avisar({ titulo: 'No se pudo usar la imagen', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function validar(): boolean {
    if (!n) return false;
    const tel = (n.telefono ?? '').replace(/[\s-]/g, '');
    const e = {
      nombre: validarNombre(n.nombre, { minimo: 2, maximo: 60 }) ?? undefined,
      telefono: tel && !/^\+?\d{7,15}$/.test(tel) ? 'Escribe un teléfono válido (solo números)' : undefined,
    };
    setErrores(e);
    return !e.nombre && !e.telefono;
  }

  async function guardar() {
    if (!n || !validar()) return;
    setGuardando(true);
    try {
      await guardarNegocio(db, n);
      toast({ texto: 'Guardado correctamente.', icono: 'checkmark-circle' });
      volver();
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  /** PDF de muestra con los datos que están en pantalla (sin guardar) y la primera obra en curso. */
  async function muestra() {
    if (!n || !validar()) return;
    const obras = await listarObras(db);
    const obra = obras.find((o) => o.estado === 'en_curso') ?? obras[0];
    if (!obra) return void avisar({ titulo: 'Crea una obra primero', mensaje: 'La vista previa usa los datos de una obra.', tipo: 'aviso' });
    const s = semanaDe(hoyISO());
    const d = await datosReporte(db, obra.id, s.desde, s.hasta);
    if (!d) return;
    const html = htmlReporte(
      { nombre: n.nombre, telefono: n.telefono, direccion: n.direccion, logo: n.logo },
      { nombre: obra.nombre, cliente: obra.cliente, direccion: obra.direccion, fechaInicio: obra.fecha_inicio, fechaFin: obra.fecha_fin, responsable: n.nombre },
      { ...d.reporte, avances: d.reporte.avances.map((a) => ({ ...a, fotos: [] })) },
      hoyISO(),
      n.logo ? null : await imagenParaPdf(imagenes.marcaPdf),
      '',
    );
    await compartirPdf(html, 'Vista previa del reporte').catch(() => avisar({ titulo: 'No se pudo generar el PDF', tipo: 'error' }));
  }

  const encabezado = <EncabezadoApp titulo="Mi empresa" subtitulo="Así aparece en los reportes para el cliente" onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={<BotonDegradado texto="Guardar" icono="checkmark" onPress={() => void guardar()} cargando={guardando} deshabilitado={!n} />}>
        {!n ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} curva className="gap-l">
                <View className="flex-row items-center gap-l">
                  <Pulsa onPress={() => void logo()} accessibilityLabel={n.logo ? 'Cambiar logo' : 'Elegir logo'} className="h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-tarjeta border-[1.5px] border-dashed border-marca bg-marca-suave">
                    {n.logo ? <Image source={{ uri: n.logo }} style={{ width: 84, height: 84 }} resizeMode="contain" accessibilityIgnoresInvertColors /> : <Ionicons name="image-outline" size={30} color={pal.acento} />}
                  </Pulsa>
                  <View className="flex-1 gap-s">
                    <Text className="font-extra text-[15px] text-tinta">Logo</Text>
                    <Text className="text-[12.5px] text-gris">PNG o JPG de hasta 700 KB. Si no eliges uno, el PDF usa la franja de ObraControl.</Text>
                    {n.logo ? (
                      <Pulsa onPress={() => cambiar({ logo: null })} accessibilityLabel="Quitar logo" className="self-start">
                        <Text className="font-extra text-[13.5px] text-peligro dark:text-peligro-claro">Quitar logo</Text>
                      </Pulsa>
                    ) : null}
                  </View>
                </View>
                <Campo etiqueta="Nombre de la empresa" icono="business" placeholder="Ej.: Construcciones Horizonte" value={n.nombre} onChangeText={(t) => cambiar({ nombre: t })} error={errores.nombre} maxLength={60} />
                <Campo etiqueta="Teléfono de contacto" icono="call" placeholder="Ej.: 71234567" keyboardType="phone-pad" value={n.telefono ?? ''} onChangeText={(t) => cambiar({ telefono: t })} error={errores.telefono} />
                <Campo etiqueta="Dirección (opcional)" icono="location" placeholder="Ej.: Av. Blanco Galindo km 4" value={n.direccion ?? ''} onChangeText={(t) => cambiar({ direccion: t })} maxLength={120} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} className="gap-l">
                <TituloSeccion titulo="Reporte para el cliente" subtitulo="Prueba cómo se ve el encabezado con tus datos" />
                <BotonDegradado texto="Ver un reporte de muestra" icono="eye-outline" variante="contorno" onPress={() => void muestra()} />
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
