import Icon, { type IconName } from '@/components/Icon';
import MiniPlayer from '@/components/MiniPlayer';
import Txt from '@/components/Txt';
import { colors } from '@/constants/theme';
import { calcSize } from '@/utils/normalize';
import { BottomTabBarHeightCallbackContext, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface TabLook {
  title: string;
  icon: IconName;
}

/** Barra flutuante: o separador activo fica num fundo azul, com ícone e texto brancos. */
export default function TabBar({ state, navigation, looks }: BottomTabBarProps & { looks: Record<string, TabLook> }) {
  const { bottom } = useSafeAreaInsets();
  const setHeight = useContext(BottomTabBarHeightCallbackContext);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  if (typing) return null;
  return (
    <View pointerEvents="box-none" className="absolute bottom-[0pxh] w-full px-[14pxw]" style={{ paddingBottom: bottom + calcSize(8, 'h') }} onLayout={(e) => setHeight?.(e.nativeEvent.layout.height)}>
      {/* Esconde o conteúdo que passaria por baixo da barra */}
      <View pointerEvents="none" className="absolute bottom-[0pxh] left-[0pxw] right-[0pxw] bg-page" style={{ height: bottom + calcSize(36, 'h') }} />
      <MiniPlayer />
      <View
        accessibilityRole="tablist"
        className="flex-row rounded-[26pxw] bg-white p-[6pxw]"
        style={{ elevation: 10, shadowColor: '#171a2e', shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } }}
      >
        {state.routes.map((route, index) => (
          <Tab
            key={route.key}
            look={looks[route.name]}
            on={state.index === index}
            onPress={() => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (state.index !== index && !event.defaultPrevented) navigation.navigate(route.name);
            }}
          />
        ))}
      </View>
    </View>
  );
}

function Tab({ look, on, onPress }: { look: TabLook; on: boolean; onPress: () => void }) {
  const progress = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: on ? 1 : 0, duration: 180, useNativeDriver: true }).start();
  }, [on, progress]);
  const color = on ? colors.white : colors.muted;
  return (
    <Pressable accessibilityRole="tab" accessibilityLabel={look.title} accessibilityState={{ selected: on }} onPress={onPress} className="flex-1 items-center justify-center py-[8pxh] gap-[3pxh]">
      <Animated.View
        className="absolute top-[0pxh] bottom-[0pxh] left-[0pxw] right-[0pxw] rounded-[20pxw]"
        style={{ backgroundColor: colors.primary, opacity: progress, transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }}
      />
      <Icon name={look.icon} color={color} />
      <Txt className="text-[12pxw] leading-[16pxw] font-inter-600" variant="small" maxFontSizeMultiplier={1.2} numberOfLines={1} style={{ color }}>{look.title}</Txt>
    </Pressable>
  );
}
