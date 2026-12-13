import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Boton } from '../src/components/Formulario';
import { Pantalla } from '../src/components/Pantalla';
import { listarObras, type Obra } from '../src/db/obras';
import { formatearMonto } from '../src/lib/format';
import { colores } from '../src/theme';

export default function Inicio() {
  const db = useSQLiteContext();
  const [obras, setObras] = useState<Obra[]>([]);

  useFocusEffect(
    useCallback(() => {
      listarObras(db).then(setObras);
    }, [db]),
  );

  return (
    <Pantalla>
      <Boton titulo="Nueva obra" onPress={() => router.push('/obra/nueva')} />
      {obras.length === 0 && <Text style={estilos.detalle}>Todavía no hay obras.</Text>}
      {obras.map((obra) => (
        <Pressable key={obra.id} style={estilos.tarjeta} onPress={() => router.push(`/obra/${obra.id}`)}>
          <Text style={estilos.nombre}>{obra.nombre}</Text>
          <Text style={estilos.detalle}>{formatearMonto(obra.presupuesto_total)}</Text>
        </Pressable>
      ))}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { backgroundColor: colores.blanco, borderColor: colores.borde, borderWidth: 1, borderRadius: 12, padding: 14 },
  nombre: { color: colores.texto, fontWeight: '700' },
  detalle: { color: colores.textoSuave },
});
