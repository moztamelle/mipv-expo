import { calcSize } from '@/utils/normalize';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Card, { MenuRow, Section } from '@/components/Card';
import PreenchimentoPerfil from '@/components/PreenchimentoPerfil';
import { Alert, MiniBadge } from '@/components/Feedback';
import Screen from '@/components/Screen';
import Txt from '@/components/Txt';
import { IGREJA } from '@/constants/theme';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import useAppInfo from '@/zustand/app-info';
import { confirmAction } from '@/zustand/dialog';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import React from 'react';
import { View } from 'react-native';

export default function Perfil() {
  const navigation = useNavigation();
  const { user, unread, signOut, refreshUser, refreshUnread } = useAppInfo();
  useRefreshOnFocus(() => {
    if (!user) return;
    void refreshUser();
    void refreshUnread();
  });

  if (!user) {
    return (
      <Screen area="familia" title="Perfil" root>
        <View className="flex-1 justify-center px-[20pxw] gap-[14pxh]">
          <View className="items-center pb-[14pxh] gap-[12pxh]">
            <Image className="w-[110pxw] h-[110pxw]" source={require('@assets/logo.png')} contentFit="contain" />
            <Txt className="text-center" variant="h2">{IGREJA.replace(' Palavra', '\nPalavra')}</Txt>
            <Txt className="text-center" variant="muted">Com uma conta pode participar nos eventos, inscrever os seus tutelados, dizer onde serve e falar com a igreja.</Txt>
          </View>
          <Button title="Criar conta" onPress={() => navigation.navigate('Registo')} />
          <Button title="Já tenho conta" variant="ghost" onPress={() => navigation.navigate('Login')} />
        </View>
      </Screen>
    );
  }

  const sair = async () => {
    if (await confirmAction({ title: 'Sair da conta?', message: 'Deixa de receber os avisos neste telemóvel até voltar a entrar.', confirmLabel: 'Sair' })) await signOut();
  };
  const incompleto = !user.sexo || !user.data_nascimento;

  return (
    <Screen
      area="familia"
      root
      header={
        <View className="flex-row items-center px-[16pxw] pt-[14pxh] pb-[22pxh] gap-[16pxw]">
          <View className="rounded-full p-[3pxw] bg-white"><Avatar name={user.nome} photo={user.foto} size={calcSize(74, 'w')} /></View>
          <View className="flex-1 gap-[4pxh]">
            <Txt className="text-white text-[22pxw] leading-[28pxw]" variant="title" accessibilityRole="header">{user.nome}</Txt>
            <Txt className="text-white opacity-90" variant="small">{user.login}{user.filial ? ` · ${user.filial}` : ''}</Txt>
            <View className="flex-row flex-wrap gap-[6pxw]">
              {user.papel === 'ADMIN' && <MiniBadge tone="violet">Administrador</MiniBadge>}
              {user.e_servo && <MiniBadge tone="success">Serve na igreja</MiniBadge>}
            </View>
          </View>
        </View>
      }
    >
      {incompleto && <Alert tone="warning">Faltam dados no seu perfil: abra “Os meus dados” para completar.</Alert>}
      <PreenchimentoPerfil user={user} onPress={() => navigation.navigate('EditarPerfil')} />
      <Card className="p-0">
        <MenuRow icon="user" tone="primary" title="Os meus dados" onPress={() => navigation.navigate('EditarPerfil')} />
        <MenuRow icon="users" tone="violet" title="A minha família" text="Tutelados e convites" onPress={() => navigation.navigate('Familia')} />
        <MenuRow icon="heart" tone="danger" title="Serviço na igreja" text="Onde sirvo na casa do Senhor" onPress={() => navigation.navigate('Servico')} />
        {(user.papel === 'ADMIN' || user.e_servo) && <MenuRow icon="file" tone="warning" title="Documentos" text="Ver e submeter documentos do ministério" onPress={() => navigation.navigate('Documentos')} />}
        {(user.papel === 'ADMIN' || user.e_servo) && <MenuRow icon="check" tone="success" title="Confirmar membresia" text="De quem não usa a app" onPress={() => navigation.navigate('ConfirmarMembresia')} />}
        <MenuRow icon="calendar" tone="info" title="Os meus eventos" onPress={() => navigation.navigate('MeusEventos')} last />
      </Card>
      {user.papel === 'ADMIN' && (
        <Section title="Administração">
          <Card className="p-0">
            <MenuRow icon="calendar" tone="success" title="Gerir eventos" text="Criar, editar e ver inscritos" onPress={() => navigation.navigate('GerirEventos')} />
            <MenuRow icon="users" tone="violet" title="Gerir membros" text="Registar e editar fiéis e tutelados" onPress={() => navigation.navigate('GerirMembros')} last />
          </Card>
        </Section>
      )}
      <Card className="p-0">
        <MenuRow icon="message" tone="info" title="Mensagens à administração" text="Pedir assistência, sugerir ou reportar" onPress={() => navigation.navigate('Mensagens')} />
        <MenuRow icon="bell" tone="warning" title="Notificações" badge={unread} onPress={() => navigation.navigate('Notificacoes')} last />
      </Card>
      <Card className="p-0">
        <MenuRow icon="lock" tone="neutral" title="Trocar palavra-passe" onPress={() => navigation.navigate('TrocarPalavraPasse')} />
        <MenuRow icon="userX" tone="neutral" title="Eliminar a minha conta" onPress={() => navigation.navigate('EliminarConta')} last />
      </Card>
      <Button title="Sair" icon="logout" variant="dangerGhost" onPress={() => void sair()} />
    </Screen>
  );
}
