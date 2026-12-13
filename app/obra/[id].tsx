import { useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Boton, Campo } from '../../src/components/Formulario';
import { Pantalla } from '../../src/components/Pantalla';
import { crearGasto, crearRubro, resumenPorRubro, type ResumenRubro } from '../../src/db/obras';
import { calcularDesvio } from '../../src/lib/desvio';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { colores } from '../../src/theme';

export default function DetalleObra() {
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const obraId = Number(id);
  const [rubros, setRubros] = useState<ResumenRubro[]>([]);
  const [nombre, setNombre] = useState('');
  const [monto, setMonto] = useState('');

  const cargar = useCallback(async () => {
    setRubros(await resumenPorRubro(db, obraId));
  }, [db, obraId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const valor = () => Number(monto.replace(',', '.'));

  async function agregar(rubroId?: number) {
    if (!nombre.trim() || !(valor() > 0)) {
      Alert.alert('Datos incompletos', 'Escribe una descripción y un monto mayor a cero.');
      return;
    }
    if (rubroId === undefined) await crearRubro(db, obraId, nombre.trim(), valor());
    else await crearGasto(db, rubroId, nombre.trim(), valor(), hoyISO());
    setNombre('');
    setMonto('');
    await cargar();
  }

  return (
    <Pantalla>
      <Campo placeholder="Rubro o descripción del gasto" value={nombre} onChangeText={setNombre} />
      <Campo placeholder="Monto (Bs)" value={monto} onChangeText={setMonto} keyboardType="decimal-pad" />
      <Boton titulo="Agregar rubro" onPress={() => agregar()} />
      {rubros.map((rubro) => {
        const desvio = calcularDesvio(rubro.presupuesto, rubro.gastado);
        return (
          <View key={rubro.id} style={estilos.tarjeta}>
            <Text style={estilos.nombre}>{rubro.nombre}</Text>
            <Text style={desvio.excedido ? estilos.excedido : estilos.detalle}>
              {formatearMonto(rubro.gastado)} de {formatearMonto(rubro.presupuesto)} ({desvio.porcentaje}%)
            </Text>
            <Boton titulo="Cargar gasto a este rubro" onPress={() => agregar(rubro.id)} />
          </View>
        );
      })}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: colores.blanco, borderColor: colores.borde, borderWidth: 1, borderRadius: 12, padding: 14, gap: 8 },
  nombre: { color: colores.texto, fontWeight: '700' },
  detalle: { color: colores.textoSuave },
  excedido: { color: '#b91c1c', fontWeight: '700' },
});
