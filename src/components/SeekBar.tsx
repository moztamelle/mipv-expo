import { colors } from '@/constants/theme';
import { calcSize } from '@/utils/normalize';
import { clock, spoken } from '@/utils/time';
import React, { useRef, useState } from 'react';
import { type GestureResponderEvent, View } from 'react-native';
import Txt from './Txt';

interface Props {
  position: number;
  duration: number;
  onSeek: (seconds: number) => void;
}

/** Barra do tempo: toca-se ou arrasta-se. Só salta ao largar, para não pedir o som a cada movimento. */
export default function SeekBar({ position, duration, onSeek }: Props) {
  const width = useRef(1);
  const grab = useRef({ pageX: 0, start: 0 });
  const [dragging, setDragging] = useState<number | null>(null);
  const shown = dragging ?? Math.min(position, duration || position);
  const ratio = duration ? Math.min(1, Math.max(0, shown / duration)) : 0;
  const at = (e: GestureResponderEvent) => Math.min(1, Math.max(0, (grab.current.start + e.nativeEvent.pageX - grab.current.pageX) / width.current)) * duration;
  const knob = calcSize(18, 'w');
  return (
    <View>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Tempo da gravação"
        accessibilityValue={{ text: `${spoken(shown)} de ${spoken(duration)}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => duration > 0 && onSeek(Math.min(duration, Math.max(0, position + (e.nativeEvent.actionName === 'increment' ? 60 : -60))))}
        onLayout={(e) => (width.current = Math.max(1, e.nativeEvent.layout.width))}
        onStartShouldSetResponder={() => duration > 0}
        onMoveShouldSetResponder={() => duration > 0}
        // O ecrã rola na vertical: sem isto, roubava o gesto a meio
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => {
          grab.current = { pageX: e.nativeEvent.pageX, start: e.nativeEvent.locationX };
          setDragging(at(e));
        }}
        onResponderMove={(e) => setDragging(at(e))}
        onResponderRelease={(e) => {
          onSeek(at(e));
          setDragging(null);
        }}
        onResponderTerminate={() => setDragging(null)}
        className="justify-center h-[40pxw]"
      >
        <View pointerEvents="none" className="rounded-[3pxw] overflow-hidden h-[5pxw]" style={{ backgroundColor: 'rgba(255,255,255,0.28)' }}>
          <View style={{ height: '100%', width: `${ratio * 100}%`, backgroundColor: colors.accent }} />
        </View>
        <View pointerEvents="none" style={{ position: 'absolute', left: `${ratio * 100}%`, marginLeft: -knob / 2, width: knob, height: knob, borderRadius: knob / 2, backgroundColor: colors.white }} />
      </View>
      <View className="flex-row justify-between">
        <Txt className="text-white" variant="label">{clock(shown)}</Txt>
        <Txt className="text-white opacity-90" variant="label">{duration ? clock(duration) : '--:--'}</Txt>
      </View>
    </View>
  );
}
