import api from '@/api';
import storage from '@/utils/storage';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

/** O Expo Go e o navegador não recebem push: só a app instalada. */
export const disponivel = Platform.OS !== 'web' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
export const notifications = () => require('expo-notifications') as typeof import('expo-notifications');

/** Pede autorização e entrega à API o token FCM deste aparelho. Sem autorização, os avisos ficam só no sino. */
export const registerPush = async () => {
  if (!disponivel) return;
  try {
    const N = notifications();
    if (Platform.OS === 'android') {
      await N.setNotificationChannelAsync('default', { name: 'Avisos da igreja', importance: N.AndroidImportance.HIGH });
    }
    const { granted } = await N.requestPermissionsAsync();
    if (!granted) return;
    const { data } = await N.getDevicePushTokenAsync();
    await api.put('/api/fcm-tokens', { token: data, device_info: Constants.deviceName ?? '', plataforma: Platform.OS });
    await storage.set('PUSH_TOKEN', String(data));
  } catch (error) {
    console.log('[push] Este aparelho não ficou registado:', error);
  }
};
