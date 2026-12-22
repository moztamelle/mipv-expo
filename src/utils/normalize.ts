import { NativeWindStyleSheet } from 'nativewind';
import { Dimensions, PixelRatio, type ViewStyle, type TextStyle } from 'react-native';

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/** Ecrã em que a app foi desenhada: aqui, 1pxw = 1pxh = 1. */
const BASE = { w: 390, h: 844 };
/** Limites: em telemóveis pequenos as letras continuam legíveis e em tablets nada fica gigante. */
const scale = (ratio: number) => Math.min(1.4, Math.max(0.9, ratio));
const SCALE = { w: scale(SCREEN_WIDTH / BASE.w), h: scale(SCREEN_HEIGHT / BASE.h) };

/** Medida proporcional ao ecrã, para props e estilos: size={calcSize(40, 'w')}. */
export const calcSize = (num: number, type: 'w' | 'h' = 'w') => PixelRatio.roundToNearestPixel(num * SCALE[type]);

type Style = keyof ViewStyle | keyof TextStyle;

const PROPS: Record<string, Style[]> = {
  text: ['fontSize'],
  leading: ['lineHeight'],
  w: ['width'],
  'max-w': ['maxWidth'],
  'min-w': ['minWidth'],
  h: ['height'],
  'max-h': ['maxHeight'],
  'min-h': ['minHeight'],
  p: ['padding'],
  px: ['paddingHorizontal'],
  py: ['paddingVertical'],
  pl: ['paddingLeft'],
  pr: ['paddingRight'],
  pt: ['paddingTop'],
  pb: ['paddingBottom'],
  m: ['margin'],
  mx: ['marginHorizontal'],
  my: ['marginVertical'],
  ml: ['marginLeft'],
  mr: ['marginRight'],
  mt: ['marginTop'],
  mb: ['marginBottom'],
  gap: ['gap'],
  'gap-x': ['columnGap'],
  'gap-y': ['rowGap'],
  rounded: ['borderRadius'],
  'rounded-t': ['borderTopLeftRadius', 'borderTopRightRadius'],
  'rounded-b': ['borderBottomLeftRadius', 'borderBottomRightRadius'],
  top: ['top'],
  bottom: ['bottom'],
  left: ['left'],
  right: ['right'],
};

const UNIT = /^(-?)([a-z-]+)-\[(\d+(?:\.\d+)?)px([wh])\]$/;
const done = new Map<string, string>();

/**
 * Regista no NativeWind as classes com pxw (largura) e pxh (altura): "px-[16pxw] gap-[8pxh]".
 * Não se chama à mão: o plugin do Babel aplica-o a cada className.
 */
export default function normalize(className?: string | null | false): string {
  if (!className) return '';
  const known = done.get(className);
  if (known !== undefined) return known;
  const result = className
    .split(/\s+/)
    .map((name) => {
      const match = UNIT.exec(name);
      if (!match) {
        if (__DEV__ && /px[wh]/.test(name)) console.error(`[normalize] Classe mal escrita: ${name}`);
        return name;
      }
      const [, minus, prop, num, unit] = match;
      const props = PROPS[prop];
      if (!props) {
        if (__DEV__) console.error(`[normalize] "${prop}" não aceita pxw/pxh: ${name}`);
        return name;
      }
      const size = calcSize(Number(num), unit as 'w' | 'h') * (minus ? -1 : 1);
      // Nome próprio, para não se confundir com as classes do Tailwind (px-16 são 64)
      const id = `${minus}${prop}-${num}px${unit}`;
      NativeWindStyleSheet.create({ styles: { [id]: Object.fromEntries(props.map((p) => [p, size])) } });
      return id;
    })
    .join(' ');
  done.set(className, result);
  return result;
}
