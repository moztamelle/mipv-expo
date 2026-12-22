import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export interface Anexo {
  uri: string;
  name: string;
  type: string;
  size?: number;
}

const OFFICE = 'application/vnd.openxmlformats-officedocument';
const MIMES: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: `${OFFICE}.wordprocessingml.document`,
  xls: 'application/vnd.ms-excel',
  xlsx: `${OFFICE}.spreadsheetml.sheet`,
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

/** O tipo do ficheiro, pela extensão; undefined se não for aceite. */
export const mimeOf = (name: string): string | undefined => MIMES[name.split('.').pop()?.toLowerCase() ?? ''];

/** Escolhe um PDF, Word, Excel ou imagem nos ficheiros do telemóvel. null: a pessoa desistiu. */
export const pickDocument = async (): Promise<Anexo | null> => {
  // Só aqui: numa versão da app instalada antes deste módulo, a importação no topo impedia a app de abrir
  const { getDocumentAsync } = require('expo-document-picker') as typeof import('expo-document-picker');
  const r = await getDocumentAsync({ type: [...new Set(Object.values(MIMES))], copyToCacheDirectory: true });
  if (r.canceled) return null;
  const { uri, name, size, mimeType } = r.assets[0];
  return { uri, name, size, type: mimeOf(name) ?? mimeType ?? '' };
};

/** Escolhe uma foto (por exemplo, de uma carta em papel): inteira, em JPEG e mais leve. */
export const pickPhotoDocument = async (): Promise<Anexo | null> => {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (r.canceled) return null;
  const { uri, width, height } = r.assets[0];
  const image = ImageManipulator.manipulate(uri);
  // O texto tem de se continuar a ler
  if (Math.max(width, height) > 2400) image.resize(width >= height ? { width: 2400 } : { height: 2400 });
  const saved = await (await image.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
  return { uri: saved.uri, name: `foto-${Date.now()}.jpg`, type: 'image/jpeg' };
};
