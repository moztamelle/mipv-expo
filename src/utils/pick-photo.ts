import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

/** Escolhe uma foto, recorta (quadrado ou, nos cartazes, 16:9) e reduz (poupa dados móveis). null: a pessoa desistiu. */
export const pickPhoto = async (cartaz = false): Promise<string | null> => {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: cartaz ? [16, 9] : [1, 1], quality: 1 });
  if (r.canceled) return null;
  const image = await ImageManipulator.manipulate(r.assets[0].uri).resize({ width: cartaz ? 1280 : 800 }).renderAsync();
  return (await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.8 })).uri;
};
