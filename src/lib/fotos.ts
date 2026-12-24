/**
 * Fotos de comprobantes y de avance (HU-02, HU-03). En el teléfono se copian a la carpeta de la app
 * (siguen ahí aunque se borre la galería); en el navegador se guardan como data URI dentro de la base.
 * Si el permiso de cámara se niega, siempre queda la galería como alternativa (SPEC 9).
 */
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

const enWeb = Platform.OS === 'web';
const CARPETA = 'fotos-obra';

export class PermisoNegado extends Error {
  constructor() {
    super('No diste permiso para usar la cámara. Puedes elegir la foto desde la galería.');
  }
}

async function guardar(a: ImagePicker.ImagePickerAsset): Promise<string> {
  if (enWeb) return a.base64 ? `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}` : a.uri;
  const carpeta = new Directory(Paths.document, CARPETA);
  if (!carpeta.exists) carpeta.create({ intermediates: true });
  const destino = new File(carpeta, `foto-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}.jpg`);
  new File(a.uri).copy(destino);
  return destino.uri;
}

const OPCIONES: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.55, base64: enWeb, exif: false };

/** Toma una foto con la cámara. Devuelve null si se canceló. */
export async function tomarFoto(): Promise<string | null> {
  if (!enWeb) {
    const p = await ImagePicker.requestCameraPermissionsAsync();
    if (!p.granted) throw new PermisoNegado();
  }
  const r = await ImagePicker.launchCameraAsync(OPCIONES);
  if (r.canceled || !r.assets?.length) return null;
  return guardar(r.assets[0]);
}

/** Elige una o varias fotos de la galería. */
export async function elegirFotos(varias = false): Promise<string[]> {
  const r = await ImagePicker.launchImageLibraryAsync({ ...OPCIONES, allowsMultipleSelection: varias, selectionLimit: varias ? 6 : 1 });
  if (r.canceled || !r.assets?.length) return [];
  return Promise.all(r.assets.map(guardar));
}

/** RP-02: borra el archivo de una foto (las data URI viven en la base y se van con la fila). */
export function borrarFoto(uri: string | null | undefined): void {
  if (!uri || enWeb || !uri.startsWith('file:')) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch (e) {
    console.warn('No se pudo borrar la foto', e);
  }
}

export function borrarFotos(uris: (string | null | undefined)[]): void {
  uris.forEach(borrarFoto);
}
