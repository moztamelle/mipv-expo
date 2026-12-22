import { calcSize } from '@/utils/normalize';
import { colors } from '@/constants/theme';
import React from 'react';
import { ActivityIndicator, Pressable, type StyleProp, View, type ViewStyle } from 'react-native';
import Icon, { type IconName } from './Icon';
import { useArea } from './Screen';
import Txt from './Txt';

/** Azul, branco ou dourado; a cor fica no ícone (icon: null usa a da área do ecrã). */
const VARIANTS = {
  primary: { bg: colors.primary, fg: colors.white, border: colors.primary, icon: colors.accent },
  light: { bg: colors.white, fg: colors.primary, border: colors.field, icon: null },
  ghost: { bg: colors.white, fg: colors.primary, border: colors.field, icon: null },
  accent: { bg: colors.accent, fg: colors.primary, border: colors.accent, icon: colors.primary },
  onColor: { bg: 'rgba(255,255,255,0.12)', fg: colors.white, border: 'rgba(255,255,255,0.55)', icon: colors.accent },
  danger: { bg: colors.danger, fg: colors.white, border: colors.danger, icon: colors.white },
  dangerGhost: { bg: colors.white, fg: colors.danger, border: colors.field, icon: colors.danger },
};

interface Props {
  title: string;
  onPress: () => void;
  variant?: keyof typeof VARIANTS;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  /** O NativeWind entrega as classes em style. */
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Button({ title, onPress, variant = 'primary', icon, loading, disabled, compact, style }: Props) {
  const area = useArea();
  const v = VARIANTS[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          borderWidth: 1,
          borderRadius: calcSize(15, 'w'),
          minHeight: calcSize(compact ? 44 : 52, 'h'),
          paddingHorizontal: calcSize(compact ? 14 : 18, 'w'),
          paddingVertical: calcSize(8, 'h'),
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.45 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      <View className="flex-row items-center justify-center gap-[8pxw]">
        {loading ? <ActivityIndicator size="small" color={v.fg} /> : icon ? <Icon name={icon} size={calcSize(20, 'w')} color={v.icon ?? area.icon} /> : null}
        <Txt className="text-center shrink" variant="strong" style={{ color: v.fg }}>{title}</Txt>
      </View>
    </Pressable>
  );
}
