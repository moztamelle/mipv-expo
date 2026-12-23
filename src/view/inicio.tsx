import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import PostagemCard from '@/components/PostagemCard';
import Bell from '@/components/Bell';
import Button from '@/components/Button';
import Card, { Section } from '@/components/Card';
import ConteudoCard from '@/components/ConteudoCard';
import EventoCard, { EventoDestaque } from '@/components/EventoCard';
import { Empty, ErrorState, Loading } from '@/components/Feedback';
import Icon, { type IconName } from '@/components/Icon';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { type Area, AREAS, IGREJA, TONES } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import type { Postagem } from '@/model/postagem';
import type { Paginated } from '@/model/church';
import type { Evento } from '@/model/evento';
import type { Multimedia } from '@/model/multimedia';
import { calcSize } from '@/utils/normalize';
import useAppInfo from '@/zustand/app-info';
import { useMembresia } from '@/zustand/membresia';
import { formatDay } from '@/utils/format';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, View } from 'react-native';

const semEventos = { ok: true as const, data: { data: [] as Evento[] } as Paginated<Evento> };

/** As listas da página inicial; se uma falhar, falha o conjunto (é quase sempre falta de internet). Os eventos só com sessão. */
const load = async (comSessao: boolean) => {
  const [eventos, postagens, conteudos] = await Promise.all([
    comSessao ? api.get<Paginated<Evento>>('/api/eventos', { limit: 2 }) : Promise.resolve(semEventos),
    api.get<Paginated<Postagem>>('/api/postagens', { limit: 3 }),
    api.get<Paginated<Multimedia>>('/api/multimedia', { limit: 4 }),
  ]);
  for (const r of [eventos, postagens, conteudos]) if (!r.ok) return r;
  if (!eventos.ok || !postagens.ok || !conteudos.ok) throw new Error('impossível');
  return { ok: true as const, data: { eventos: eventos.data.data, postagens: postagens.data.data, conteudos: conteudos.data.data } };
};

export default function Inicio() {
  const navigation = useNavigation();
  const { user, refreshUnread } = useAppInfo();
  const { data, error, loading, reload } = useAsync(() => load(!!user), [user?.id]);
  const { pendente, check } = useMembresia();
  const refresh = () => {
    void check();
    void refreshUnread();
    void reload();
  };
  useRefreshOnFocus(refresh);

  return (
    <Screen
      root
      onRefresh={refresh}
      refreshing={loading && !!data}
      header={
        <View className="flex-row items-center px-[16pxw] pt-[12pxh] pb-[22pxh] gap-[12pxw]">
          <View className="h-[54pxw] w-[54pxw] items-center justify-center rounded-[18pxw] bg-white">
            <Image className="w-[42pxw] h-[42pxw]" source={require('@assets/logo.png')} contentFit="contain" />
          </View>
          <View className="flex-1">
            <Txt className="text-white text-[24pxw] leading-[30pxw]" variant="title" accessibilityRole="header" numberOfLines={1}>{user ? `Olá, ${user.nome.split(' ')[0]}` : 'Bem-vindo(a)'}</Txt>
            <Txt className="text-white opacity-90" variant="small" numberOfLines={2}>{IGREJA}</Txt>
          </View>
          <Bell />
        </View>
      }
    >
      {user && pendente && <AvisoMembresia prazo={pendente.prazo} onPress={() => void check(true)} />}
      {user ? (
        <View className="flex-row gap-[10pxw]">
          <Atalho icon="users" area="familia" label="Família" onPress={() => navigation.navigate('Familia')} />
          <Atalho icon="calendar" area="eventos" label="Inscrições" onPress={() => navigation.navigate('MeusEventos')} />
          <Atalho icon="message" area="mensagens" label="Mensagem" onPress={() => navigation.navigate('NovaMensagem')} />
        </View>
      ) : (
        <View className="overflow-hidden rounded-[24pxw] bg-primary p-[20pxw] gap-[14pxh]">
          <Txt className="text-white text-center" variant="h2">Faça parte da família MIPV</Txt>
          <Txt className="text-white opacity-90 text-center">Crie a sua conta ou entre para ver os eventos, participar e receber os avisos da igreja.</Txt>
          <View className="flex-row gap-[10pxw]">
            <Button className="flex-1" compact title="Criar conta" variant="accent" onPress={() => navigation.navigate('Registo')} />
            <Button className="flex-1" compact title="Entrar" variant="onColor" onPress={() => navigation.navigate('Login')} />
          </View>
        </View>
      )}
      {!data && loading && <Loading />}
      {!data && error && <ErrorState message={errorMessage(error)} onRetry={refresh} />}
      {data && (
        <>
          {data.postagens.length > 0 && (
            <Section title="Postagens" action={{ label: 'Ver todas', onPress: () => navigation.navigate('Postagens') }}>
              {data.postagens.map((p) => <PostagemCard key={p.id} postagem={p} />)}
            </Section>
          )}
          {user && <Section title="Próximos eventos" action={data.eventos.length ? { label: 'Ver todos', onPress: () => navigation.navigate('Tabs', { screen: 'Eventos' }) } : undefined}>
            {data.eventos.length ? data.eventos.map((e, i) => (i === 0 ? <EventoDestaque key={e.id} evento={e} /> : <EventoCard key={e.id} evento={e} />)) : <Card><Empty icon="calendar" title="Sem eventos marcados." /></Card>}
          </Section>}
          <Section title="Últimas mensagens" action={data.conteudos.length ? { label: 'Ver todas', onPress: () => navigation.navigate('Tabs', { screen: 'Multimedia' }) } : undefined}>
            {data.conteudos.length ? data.conteudos.map((m) => <ConteudoCard key={m.id} item={m} />) : <Card><Empty icon="play" title="Ainda não há áudios nem vídeos." /></Card>}
          </Section>
        </>
      )}
    </Screen>
  );
}

/** Quadrado branco com ícone colorido que leva às áreas mais usadas. */
const Atalho = ({ icon, area, label, onPress }: { icon: IconName; area: Area; label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="flex-1 items-center gap-[6pxh]">
    <View className="h-[60pxw] w-full items-center justify-center rounded-[20pxw] border border-field bg-white">
      <Icon name={icon} size={calcSize(27, 'w')} color={AREAS[area].icon} />
    </View>
    <Txt className="text-ink font-inter-600" variant="small" numberOfLines={1} maxFontSizeMultiplier={1.2}>{label}</Txt>
  </Pressable>
);

/** Fica no Início enquanto a Prova de Membresia não for confirmada; tocar abre o pedido. */
const AvisoMembresia = ({ prazo, onPress }: { prazo: string | null; onPress: () => void }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel="Confirmar Membresia. Toque para responder."
    onPress={onPress}
    className="flex-row items-center gap-[12pxw] rounded-[18pxw] border p-[14pxw]"
    style={{ backgroundColor: TONES.warning.soft, borderColor: TONES.warning.dot }}
  >
    <Icon name="warning" size={calcSize(24, 'w')} color={TONES.warning.dot} />
    <View className="flex-1 gap-[2pxh]">
      <Txt variant="strong" style={{ color: TONES.warning.text }}>Confirmar Membresia</Txt>
      <Txt variant="small" style={{ color: TONES.warning.text }}>{prazo ? `Confirme até ${formatDay(prazo)}.` : 'Confirme que continua no ministério.'} Toque para responder.</Txt>
    </View>
    <Icon name="chevronRight" size={calcSize(20, 'w')} color={TONES.warning.text} />
  </Pressable>
);
