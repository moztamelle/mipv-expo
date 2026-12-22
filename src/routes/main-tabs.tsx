import type { TabParamList } from '@/types/navigation';
import Eventos from '@/view/eventos/lista';
import Inicio from '@/view/inicio';
import { MultimediaLista } from '@/view/multimedia';
import Perfil from '@/view/perfil';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import TabBar, { type TabLook } from './tab-bar';

const Tab = createBottomTabNavigator<TabParamList>();

const LOOKS: Record<keyof TabParamList, TabLook> = {
  Inicio: { title: 'Início', icon: 'home' },
  Eventos: { title: 'Eventos', icon: 'calendar' },
  Multimedia: { title: 'Multimédia', icon: 'play' },
  Perfil: { title: 'Perfil', icon: 'user' },
};

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} looks={LOOKS} />}>
      <Tab.Screen name="Inicio" component={Inicio} />
      <Tab.Screen name="Eventos" component={Eventos} />
      <Tab.Screen name="Multimedia" component={MultimediaLista} />
      <Tab.Screen name="Perfil" component={Perfil} />
    </Tab.Navigator>
  );
}
