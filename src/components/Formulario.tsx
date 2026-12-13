import { Pressable, StyleSheet, Text, TextInput, type TextInputProps } from 'react-native';

import { colores } from '../theme';

export function Campo(props: TextInputProps) {
  return <TextInput placeholderTextColor={colores.textoSuave} {...props} style={estilos.campo} />;
}

export function Boton({ titulo, onPress }: { titulo: string; onPress: () => void }) {
  return (
    <Pressable style={estilos.boton} onPress={onPress} accessibilityRole="button">
      <Text style={estilos.textoBoton}>{titulo}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  campo: { backgroundColor: colores.blanco, borderColor: colores.borde, borderWidth: 1, borderRadius: 12, padding: 14, color: colores.texto },
  boton: { backgroundColor: colores.secundario, borderRadius: 12, padding: 14, alignItems: 'center' },
  textoBoton: { color: colores.blanco, fontWeight: '700' },
});
