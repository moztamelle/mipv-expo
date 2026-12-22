import { colors } from '@/constants/theme';
import useAppInfo from '@/zustand/app-info';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { CountDot } from './Card';
import Icon from './Icon';

export default function Bell() {
  const navigation = useNavigation();
  const { user, unread } = useAppInfo();
  if (!user) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={unread ? `Notificações: ${unread} por ler` : 'Notificações'}
      onPress={() => navigation.navigate('Notificacoes')}
      className="h-[42pxw] w-[42pxw] items-center justify-center rounded-full"
      style={{ backgroundColor: 'rgba(255,255,255,0.18)' }}
      hitSlop={6}
    >
      <Icon name="bell" color={colors.white} />
      {unread > 0 && <View className="absolute -top-[5pxw] -right-[5pxw]"><CountDot value={unread} /></View>}
    </Pressable>
  );
}
