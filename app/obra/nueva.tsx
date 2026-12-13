import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert } from 'react-native';

import { Boton, Campo } from '../../src/components/Formulario';
import { Pantalla } from '../../src/components/Pantalla';
import { crearObra } from '../../src/db/obras';
import { hoyISO } from '../../src/lib/format';

export default function NuevaObra() {
  const db = useSQLiteContext();
  const [nombre, setNombre] = useState('');
  const [presupuesto, setPresupuesto] = useState('');

  async function guardar() {
    const monto = Number(presupuesto.replace(',', '.'));
    if (!nombre.trim() || !(monto > 0)) {
      Alert.alert('Datos incompletos', 'Escribe un nombre y un presupuesto mayor a cero.');
      return;
    }
    await crearObra(db, nombre.trim(), monto, hoyISO());
    router.back();
  }

  return (
    <Pantalla>
      <Campo placeholder="Nombre de la obra" value={nombre} onChangeText={setNombre} />
      <Campo placeholder="Presupuesto total (Bs)" value={presupuesto} onChangeText={setPresupuesto} keyboardType="decimal-pad" />
      <Boton titulo="Guardar obra" onPress={guardar} />
    </Pantalla>
  );
}
