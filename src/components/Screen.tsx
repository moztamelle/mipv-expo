import { type Area, AREAS, colors } from '@/constants/theme';
import { calcSize } from '@/utils/normalize';
import { BottomTabBarHeightContext } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import React, { createContext, type ReactNode, useContext, useState } from 'react';
import { KeyboardAvoidingView, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import Txt from './Txt';

const AreaContext = createContext<Area>('igreja');
/** Cor dos ícones na área em que o componente está. */
export const useArea = () => AREAS[useContext(AreaContext)];

/** Espaço a deixar no fim do conteúdo: barra flutuante ou gestos do telemóvel. */
export const useBottomSpace = () => {
  const tabs = useContext(BottomTabBarHeightContext);
  const { bottom } = useSafeAreaInsets();
  return (tabs ?? bottom) + calcSize(24, 'h');
};

interface Props {
  title?: string;
  subtitle?: string;
  area?: Area;
  /** Sem seta de voltar: separadores e trocas obrigatórias. */
  root?: boolean;
  right?: ReactNode;
  children: ReactNode;
  /** Fica sempre à vista em baixo (botão principal). */
  footer?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  /** O conteúdo é uma lista própria (FlatList): não se põe dentro de um ScrollView. */
  plain?: boolean;
  /** Substitui a linha do título no topo colorido. */
  header?: ReactNode;
  /** Fica no topo colorido, por baixo do título (ex.: pesquisa). */
  below?: ReactNode;
  /** Imagem ou cor a toda a largura, que sobe com o conteúdo. O botão de voltar fica por cima. */
  cover?: ReactNode;
}

/** Logótipo da igreja em marca de água. */
export const Watermark = ({ size = calcSize(210, 'w') }: { size?: number }) => (
  <View pointerEvents="none" className="absolute" style={{ right: -size * 0.22, top: -size * 0.12, opacity: 0.12 }}>
    <Image source={require('@assets/logo.png')} style={{ width: size, height: size }} tintColor={colors.white} contentFit="contain" />
  </View>
);

export const BackButton = ({ solid, onPress }: { solid?: boolean; onPress: () => void }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel="Voltar"
    onPress={onPress}
    hitSlop={8}
    className="h-[42pxw] w-[42pxw] items-center justify-center rounded-full"
    style={{ backgroundColor: solid ? colors.white : 'rgba(255,255,255,0.18)', elevation: solid ? 4 : 0 }}
  >
    <Icon name="arrowLeft" color={solid ? colors.ink : colors.white} />
  </Pressable>
);

/** Estrutura comum dos ecrãs: topo azul com o logótipo em marca de água e o conteúdo numa folha arredondada por cima. */
export default function Screen({ title, subtitle, area = 'igreja', root, right, children, footer, refreshing, onRefresh, plain, header, below, cover }: Props) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [scrolled, setScrolled] = useState(false);
  const bottomSpace = useBottomSpace();
  const back = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'));
  const refresh = onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} progressViewOffset={cover ? insets.top : 0} /> : undefined;
  const content = { padding: calcSize(16, 'w'), paddingTop: calcSize(20, 'h'), paddingBottom: footer ? calcSize(24, 'h') : bottomSpace, gap: calcSize(18, 'h'), flexGrow: 1 };

  return (
    <AreaContext.Provider value={area}>
      <View className="flex-1" style={{ backgroundColor: cover ? colors.page : colors.primary }}>
        {!cover && (
          <View className="overflow-hidden" style={{ paddingTop: insets.top }}>
            <Watermark />
            {header ?? (
              <View className="flex-row items-center px-[16pxw] pt-[10pxh] pb-[18pxh] gap-[12pxw]">
                {!root && <BackButton onPress={back} />}
                <View className="flex-1">
                  <Txt
                    className={root ? 'text-white text-[28pxw] leading-[36pxw]' : 'text-white text-[21pxw] leading-[28pxw]'}
                    variant="title"
                    accessibilityRole="header"
                    numberOfLines={2}
                  >
                    {title}
                  </Txt>
                  {subtitle && <Txt className="text-white opacity-90" variant="muted">{subtitle}</Txt>}
                </View>
                {right}
              </View>
            )}
            {below && <View className="px-[16pxw] pb-[18pxh]">{below}</View>}
          </View>
        )}
        <KeyboardAvoidingView className={cover ? 'flex-1' : 'flex-1 overflow-hidden rounded-t-[26pxw] bg-page'} behavior="padding">
          {plain ? (
            children
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={cover ? { flexGrow: 1 } : content}
              refreshControl={refresh}
              onScroll={cover ? (e) => setScrolled(e.nativeEvent.contentOffset.y > calcSize(190, 'w')) : undefined}
              scrollEventThrottle={32}
            >
              {cover ? (
                <>
                  {cover}
                  <View className="rounded-t-[26pxw] bg-page" style={[content, { marginTop: -calcSize(26, 'w') }]}>{children}</View>
                </>
              ) : (
                children
              )}
            </ScrollView>
          )}
        </KeyboardAvoidingView>
        {footer && <View className="bg-page"><View className="rounded-t-[22pxw] bg-white px-[16pxw] pt-[14pxh] gap-[10pxh]" style={{ paddingBottom: insets.bottom + calcSize(14, 'h'), elevation: 12 }}>{footer}</View></View>}
        {cover && (
          <>
            {scrolled && <View className="absolute w-full top-[0pxh]" style={{ height: insets.top, backgroundColor: colors.primary }} />}
            <View className="absolute left-[16pxw]" style={{ top: insets.top + calcSize(10, 'h') }}><BackButton solid onPress={back} /></View>
          </>
        )}
      </View>
    </AreaContext.Provider>
  );
}
