import { fileUrl } from '@/api/setup';
import { colors } from '@/constants/theme';
import type { EstadoInscricao, Evento } from '@/model/evento';
import { calcSize } from '@/utils/normalize';
import { dayAndMonth, formatTime } from '@/utils/format';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, View } from 'react-native';
import Card from './Card';
import { CAPA } from './ConteudoCard';
import { Badge } from './Feedback';
import Icon from './Icon';
import { Watermark } from './Screen';
import Txt from './Txt';

/** A situação do evento numa etiqueta; a minha inscrição tem prioridade. */
export function EventoBadge({ evento: e, inscricao }: { evento: Evento; inscricao?: EstadoInscricao | null }) {
  if (e.estado === 'RASCUNHO') return <Badge tone="warning">Rascunho</Badge>;
  if (e.estado === 'CANCELADO') return <Badge tone="danger">Cancelado</Badge>;
  if (inscricao === 'PARTICIPA') return <Badge tone="success">Vou participar</Badge>;
  if (inscricao === 'TUTELADOS') return <Badge tone="success">Tutelados inscritos</Badge>;
  if (inscricao === 'INTERESSADO') return <Badge tone="info">Tenho interesse</Badge>;
  if (e.estado === 'CONCLUIDO' || new Date(e.fim ?? e.inicio) < new Date()) return <Badge>Realizado</Badge>;
  if (e.lotado) return <Badge tone="warning">Lotado</Badge>;
  if (!e.inscricoes_abertas) return <Badge>Inscrições encerradas</Badge>;
  if (e.vagas_restantes !== null) return <Badge tone="primary">{e.vagas_restantes === 1 ? '1 vaga' : `${e.vagas_restantes} vagas`}</Badge>;
  return null;
}

export default function EventoCard({ evento: e, inscricao, extra }: { evento: Evento; inscricao?: EstadoInscricao; extra?: string }) {
  const navigation = useNavigation();
  const { day, month } = dayAndMonth(e.inicio);
  if (e.imagem) return <EventoCartaz evento={e} inscricao={inscricao} extra={extra} />;
  return (
    <Card className="p-0 overflow-hidden" onPress={() => navigation.navigate('Evento', { id: e.id })} label={`Evento: ${e.titulo}`}>
      <View className="flex-row p-[16pxw] gap-[14pxw]">
        <View className="items-center justify-center rounded-[16pxw] w-[58pxw] h-[64pxw]" style={{ backgroundColor: colors.primary }}>
          <Txt className="text-white text-[22pxw] leading-[26pxw]" variant="h2">{day}</Txt>
          <Txt className="text-accent" variant="small">{month}</Txt>
        </View>
        <View className="flex-1 gap-[4pxh]">
          <Txt variant="strong">{e.titulo}</Txt>
          <Txt variant="small">{formatTime(e.inicio)} · {e.local}{e.filial ? ` · ${e.filial}` : ''}</Txt>
          {extra && <Txt variant="small">{extra}</Txt>}
          <EventoBadge evento={e} inscricao={inscricao} />
        </View>
      </View>
    </Card>
  );
}

/** Evento com cartaz, no modelo dos cartões de vídeo: título em baixo e a data no quadrado branco. */
function EventoCartaz({ evento: e, inscricao, extra }: { evento: Evento; inscricao?: EstadoInscricao; extra?: string }) {
  const navigation = useNavigation();
  const { day, month } = dayAndMonth(e.inicio);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Evento: ${e.titulo}`}
      onPress={() => navigation.navigate('Evento', { id: e.id })}
      className="overflow-hidden rounded-[24pxw]"
      style={{ backgroundColor: colors.primary }}
    >
      <Image className="w-full" style={CAPA} source={fileUrl(e.imagem)} contentFit="cover" />
      <View className="absolute top-[12pxw] left-[12pxw]"><EventoBadge evento={e} inscricao={inscricao} /></View>
      <View className="flex-row items-center px-[16pxw] py-[9pxw] gap-[14pxw]">
        <View className="flex-1 gap-[2pxh]">
          <Txt className="text-white" variant="h2" numberOfLines={2}>{e.titulo}</Txt>
          <Txt className="text-white opacity-90" variant="small">{formatTime(e.inicio)} · {e.local}{e.filial ? ` · ${e.filial}` : ''}</Txt>
          {extra && <Txt className="text-white opacity-90" variant="small">{extra}</Txt>}
        </View>
        <View className="h-[46pxw] w-[46pxw] items-center justify-center rounded-[14pxw] bg-white">
          <Txt className="text-primary text-[18pxw] leading-[21pxw]" variant="h2" maxFontSizeMultiplier={1.1}>{day}</Txt>
          <Txt className="text-primary text-[12pxw] leading-[15pxw] font-inter-600" variant="small" maxFontSizeMultiplier={1.1}>{month}</Txt>
        </View>
      </View>
    </Pressable>
  );
}

/** O próximo evento, em grande, na página inicial. */
export function EventoDestaque({ evento: e }: { evento: Evento }) {
  const navigation = useNavigation();
  const { day, month } = dayAndMonth(e.inicio);
  if (e.imagem) return <EventoCartaz evento={e} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Evento: ${e.titulo}`}
      onPress={() => navigation.navigate('Evento', { id: e.id })}
      className="overflow-hidden rounded-[24pxw]"
      style={{ backgroundColor: colors.primary }}
    >
      <Watermark size={calcSize(230, 'w')} />
      <View className="p-[20pxw] gap-[14pxh]">
        <View className="flex-row items-end gap-[8pxw]">
          <Txt className="text-accent text-[46pxw] leading-[50pxw]" variant="title">{day}</Txt>
          <Txt className="text-accent pb-[5pxw]" variant="h2">{month}</Txt>
        </View>
        <View className="gap-[4pxh]">
          <Txt className="text-white text-[22pxw] leading-[29pxw]" variant="title">{e.titulo}</Txt>
          <Txt className="text-white opacity-90" variant="muted">{formatTime(e.inicio)} · {e.local}{e.filial ? ` · ${e.filial}` : ''}</Txt>
        </View>
        <View className="flex-row items-center justify-between">
          <EventoBadge evento={e} />
          <View className="flex-row items-center gap-[6pxw]">
            <Txt className="text-white" variant="label">Ver evento</Txt>
            <Icon name="chevronRight" size={calcSize(18, 'w')} color={colors.accent} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}
