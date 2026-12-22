import { calcSize } from '@/utils/normalize';
import { colors, FONT, type Tone, TONES } from '@/constants/theme';
import React, { type ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Button from './Button';
import Icon, { type IconName } from './Icon';
import { useArea } from './Screen';
import Txt from './Txt';

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <View className="self-start rounded-full px-[12pxw] py-[4pxh]" style={{ backgroundColor: TONES[tone].soft }}>
      <Txt className="font-inter-600" variant="small" style={{ color: TONES[tone].text }}>{children}</Txt>
    </View>
  );
}

/** Selo com metade da altura, para o topo do perfil. */
export function MiniBadge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <View style={{ alignSelf: 'flex-start', borderRadius: 99, paddingHorizontal: calcSize(6, 'w'), paddingVertical: calcSize(0.5, 'h'), backgroundColor: TONES[tone].soft }}>
      <Text style={{ color: TONES[tone].text, fontFamily: FONT[600], fontSize: calcSize(9, 'w'), lineHeight: calcSize(12, 'w') }}>{children}</Text>
    </View>
  );
}

const ALERT_ICON: Partial<Record<Tone, IconName>> = { danger: 'warning', warning: 'warning', success: 'check' };

export function Alert({ tone = 'danger', children }: { tone?: Tone; children?: ReactNode }) {
  if (!children) return null;
  return (
    <View accessibilityRole="alert" className="flex-row rounded-[12pxw] p-[16pxw] gap-[10pxw]" style={{ backgroundColor: TONES[tone].soft }}>
      <Icon name={ALERT_ICON[tone] ?? 'info'} size={calcSize(20, 'w')} color={TONES[tone].text} />
      <Txt className="flex-1 text-[15pxw] leading-[22pxw]" style={{ color: TONES[tone].text }}>{children}</Txt>
    </View>
  );
}

export function Loading() {
  return (
    <View className="items-center justify-center py-[48pxh]">
      <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="A carregar" />
    </View>
  );
}

export function Empty({ icon = 'inbox', title, text, action }: { icon?: IconName; title: string; text?: string; action?: ReactNode }) {
  const { icon: tint, soft } = useArea();
  return (
    <View className="items-center px-[24pxw] py-[40pxh] gap-[10pxh]">
      <View className="h-[72pxw] w-[72pxw] items-center justify-center rounded-full" style={{ backgroundColor: soft }}>
        <Icon name={icon} size={calcSize(32, 'w')} color={tint} />
      </View>
      <Txt className="text-center" variant="strong">{title}</Txt>
      {text && <Txt className="text-center" variant="muted">{text}</Txt>}
      {action}
    </View>
  );
}

export const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <Empty icon="warning" title={message} action={<Button title="Tentar novamente" variant="light" compact onPress={onRetry} />} />
);
