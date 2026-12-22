import { calcSize } from '@/utils/normalize';
import { colors } from '@/constants/theme';
import React, { type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Icon from './Icon';
import Txt from './Txt';

/** Painel que sobe de baixo, para escolher numa lista ou confirmar com mais opções. */
export default function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <SafeAreaProvider>
        <View className="flex-1 justify-end" style={{ backgroundColor: 'rgba(20,23,58,0.45)' }}>
          <Pressable className="flex-1" onPress={onClose} accessibilityLabel="Fechar" />
          <SafeAreaView className="rounded-t-[22pxw] bg-white" edges={['bottom']} style={{ maxHeight: '80%' }}>
            <View className="flex-row items-center px-[20pxw] pt-[16pxh] pb-[8pxh]">
              <Txt className="flex-1" variant="h2" accessibilityRole="header">{title}</Txt>
              <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={onClose} className="h-[44pxw] w-[44pxw] items-center justify-center">
                <Icon name="x" color={colors.muted} />
              </Pressable>
            </View>
            <ScrollView className="grow-0" keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: calcSize(20, 'w'), paddingBottom: calcSize(16, 'h'), gap: calcSize(10, 'h') }}>
              {children}
            </ScrollView>
            {footer && <View className="border-t border-border px-[20pxw] py-[16pxh] gap-[10pxh]">{footer}</View>}
          </SafeAreaView>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}
