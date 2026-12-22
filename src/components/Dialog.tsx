import { useDialog } from '@/zustand/dialog';
import React from 'react';
import { Modal, View } from 'react-native';
import Button from './Button';
import Txt from './Txt';

/** Modal único de confirmação e avisos (ver zustand/dialog). */
export default function Dialog() {
  const { request, answer } = useDialog();
  if (!request) return null;
  return (
    <Modal transparent animationType="fade" onRequestClose={() => answer(false)} statusBarTranslucent navigationBarTranslucent>
      <View accessibilityViewIsModal className="flex-1 items-center justify-center p-[24pxw]" style={{ backgroundColor: 'rgba(20,23,58,0.5)' }}>
        <View className="w-full rounded-[16pxw] bg-white p-[20pxw] max-w-[420pxw] gap-[10pxh]">
          <Txt variant="h2" accessibilityRole="header">{request.title}</Txt>
          {request.message && <Txt variant="muted">{request.message}</Txt>}
          <View className="mt-[8pxh] gap-[10pxh]">
            <Button title={request.confirmLabel} variant={request.danger ? 'danger' : 'primary'} onPress={() => answer(true)} />
            {request.cancelLabel && <Button title={request.cancelLabel} variant="ghost" onPress={() => answer(false)} />}
          </View>
        </View>
      </View>
    </Modal>
  );
}
