import { colors } from '@/constants/theme';
import React from 'react';
import { Pressable, View } from 'react-native';
import Txt from './Txt';

/** Separadores dentro de um ecrã (Próximos / Passados). */
export default function Segments<T extends string>({ value, onChange, items }: { value: T; onChange: (value: T) => void; items: { value: T; label: string }[] }) {
  return (
    <View className="flex-row rounded-[16pxw] p-[4pxw]" style={{ backgroundColor: '#e6e9f5' }} accessibilityRole="tablist">
      {items.map((i) => {
        const on = i.value === value;
        return (
          <Pressable className="flex-1 min-h-[42pxh] items-center justify-center rounded-[12pxw]"
            key={i.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(i.value)}
            style={{ backgroundColor: on ? colors.primary : 'transparent' }}
          >
            <Txt variant="label" style={{ color: on ? colors.white : colors.primary }}>{i.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}
