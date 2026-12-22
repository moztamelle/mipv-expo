import React from 'react';
import { Text, type TextProps } from 'react-native';

const variants = {
  title: 'font-inter-700 text-[25pxw] leading-[32pxw] text-ink tracking-[-0.4px]',
  h2: 'font-inter-700 text-[18pxw] leading-[25pxw] text-ink',
  strong: 'font-inter-600 text-[16pxw] leading-[23pxw] text-ink',
  body: 'font-inter-400 text-[16pxw] leading-[24pxw] text-ink',
  label: 'font-inter-600 text-[15pxw] leading-[21pxw] text-ink',
  muted: 'font-inter-400 text-[15pxw] leading-[22pxw] text-muted',
  small: 'font-inter-500 text-[13pxw] leading-[18pxw] text-muted',
};

/** Todo o texto da app passa por aqui: no Android, cada peso do Inter é uma fonte diferente. */
export default function Txt({ variant = 'body', ...rest }: TextProps & { variant?: keyof typeof variants }) {
  return <Text maxFontSizeMultiplier={1.6} {...rest} className={variants[variant]} />;
}
