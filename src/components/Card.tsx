import { calcSize } from '@/utils/normalize';
import { colors, type Tone, TONES } from '@/constants/theme';
import React, { type ReactNode } from 'react';
import { Pressable, type StyleProp, View, type ViewStyle } from 'react-native';
import Icon, { type IconName } from './Icon';
import { useArea } from './Screen';
import Txt from './Txt';

const base: ViewStyle = { backgroundColor: colors.white, borderColor: colors.field, borderWidth: 1, padding: calcSize(16, 'w'), borderRadius: calcSize(20, 'w') };

export default function Card({ children, onPress, label, style }: { children: ReactNode; onPress?: () => void; label?: string; className?: string; style?: StyleProp<ViewStyle> }) {
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [base, { opacity: pressed ? 0.85 : 1 }, style]}>
      {children}
    </Pressable>
  );
}

export function Section({ title, action, children }: { title: string; action?: { label: string; onPress: () => void }; children: ReactNode }) {
  return (
    <View className="gap-[12pxh]">
      <View className="flex-row items-center justify-between">
        <Txt className="shrink text-[20pxw] leading-[27pxw]" variant="h2" accessibilityRole="header">{title}</Txt>
        {action && (
          <Pressable accessibilityRole="button" accessibilityLabel={`${action.label}: ${title}`} onPress={action.onPress} hitSlop={12}>
            <Txt className="text-primary" variant="label">{action.label}</Txt>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

/** Quadrado colorido com ícone. */
export const IconTile = ({ icon, tone = 'primary', size = calcSize(44, 'w') }: { icon: IconName; tone?: Tone; size?: number }) => (
  <View className="items-center justify-center rounded-[14pxw]" style={{ width: size, height: size, backgroundColor: TONES[tone].soft }}>
    <Icon name={icon} size={size / 2} color={TONES[tone].text} />
  </View>
);

/** Linha de menu que abre outro ecrã. */
export function MenuRow({ icon, tone, title, text, badge, onPress, last }: { icon: IconName; tone?: Tone; title: string; text?: string; badge?: number; onPress: () => void; last?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: calcSize(14, 'w'),
        padding: calcSize(14, 'w'),
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.border,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <IconTile icon={icon} tone={tone} size={calcSize(40, 'w')} />
      <View className="flex-1">
        <Txt variant="strong">{title}</Txt>
        {text && <Txt variant="small">{text}</Txt>}
      </View>
      {!!badge && <CountDot value={badge} />}
      <Icon name="chevronRight" size={calcSize(20, 'w')} color={colors.muted} />
    </Pressable>
  );
}

export const CountDot = ({ value }: { value: number }) => (
  <View className="items-center justify-center rounded-full bg-danger px-[4pxw] min-w-[20pxw] h-[20pxw]">
    <Txt className="text-white font-inter-700 text-[11pxw] leading-[15pxw]" variant="small">{value > 99 ? '99+' : value}</Txt>
  </View>
);

/** Ícone e texto numa linha (data, local…). */
export function Fact({ icon, children }: { icon: IconName; children: ReactNode }) {
  const { icon: tint, soft } = useArea();
  return (
    <View className="flex-row items-center gap-[12pxw]">
      <View className="h-[36pxw] w-[36pxw] items-center justify-center rounded-[12pxw]" style={{ backgroundColor: soft }}>
        <Icon name={icon} size={calcSize(18, 'w')} color={tint} />
      </View>
      <Txt className="flex-1 text-ink" variant="muted">{children}</Txt>
    </View>
  );
}
