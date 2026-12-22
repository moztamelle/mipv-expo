import { showInfo } from '@/zustand/dialog';
import { Linking } from 'react-native';

/** Os links não são validados no site: sem https:// à frente, acrescenta-se. */
export const openLink = async (link: string) => {
  const url = /^[a-z][a-z0-9+.-]*:/i.test(link.trim()) ? link.trim() : `https://${link.trim()}`;
  // Só páginas e contactos: um link não pode abrir outra coisa no aparelho
  if (!/^(https?|tel|mailto|whatsapp):/i.test(url)) return void showInfo('Não foi possível abrir este link');
  try {
    await Linking.openURL(url);
  } catch {
    void showInfo('Não foi possível abrir este link', link);
  }
};
