import api from '@/api';
import { useAsync } from '@/hooks/use-async';
import useSearch from '@/hooks/use-search';
import type { Paginated } from '@/model/church';
import type { Responsavel } from '@/model/evento';
import type { Pessoa } from '@/model/user';
import { calcSize } from '@/utils/normalize';
import { useField } from 'formik';
import React from 'react';
import { Pressable, View } from 'react-native';
import Avatar from './Avatar';
import Card from './Card';
import { TextBox, Wrapper } from './Field';
import Icon from './Icon';
import Txt from './Txt';

const MIN = 3;

/** Responsáveis de um evento, escolhidos entre quem serve: a pesquisa começa às 3 letras. */
export default function ResponsaveisField({ name }: { name: string }) {
  const [{ value }, { error }, { setValue }] = useField<Responsavel[]>(name);
  const { text, setText, q, pending } = useSearch(MIN);
  const { data, loading, errorText } = useAsync(
    () => (q ? api.get<Paginated<Pessoa>>('/api/membros', { serve: 1, limit: 8 + value.length, q }) : Promise.resolve({ ok: true as const, data: null })),
    [q, value.length]
  );
  const ready = !!q && !pending && !loading;
  const options = (ready ? data?.data ?? [] : []).filter((p) => !value.some((v) => v.id === p.id)).slice(0, 8);
  return (
    <Wrapper
      label="Responsáveis (opcional)"
      error={(error as string | undefined) || errorText || undefined}
      hint={options.length ? undefined : ready ? 'Ninguém que sirva com este nome.' : `Escreva pelo menos ${MIN} letras do nome. Só aparecem pessoas que servem.`}
    >
      {value.map((p) => (
        <View key={p.id} className="flex-row items-center rounded-[14pxw] bg-primary-soft pl-[10pxw] py-[6pxh] gap-[10pxw]">
          <Avatar name={p.nome} photo={p.foto} size={calcSize(32, 'w')} />
          <Txt className="flex-1" variant="label">{p.nome}</Txt>
          <Pressable accessibilityRole="button" accessibilityLabel={`Retirar ${p.nome}`} onPress={() => void setValue(value.filter((v) => v.id !== p.id))} className="h-[44pxw] w-[44pxw] items-center justify-center">
            <Icon name="x" size={calcSize(18, 'w')} />
          </Pressable>
        </View>
      ))}
      <TextBox icon="search" accessibilityLabel="Pesquisar responsável" value={text} onChangeText={setText} autoCorrect={false} placeholder="Pesquisar pelo nome" />
      {options.map((p) => (
        <Card
          key={p.id}
          label={`Escolher ${p.nome}`}
          onPress={() => {
            void setValue([...value, { id: p.id, nome: p.nome, foto: p.foto }]);
            setText('');
          }}
        >
          <View className="flex-row items-center gap-[12pxw]">
            <Avatar name={p.nome} photo={p.foto} />
            <View className="flex-1">
              <Txt variant="strong">{p.nome}</Txt>
              <Txt variant="small">{p.telemovel ?? p.email ?? 'Sem contacto'}</Txt>
            </View>
            <Icon name="plus" />
          </View>
        </Card>
      ))}
    </Wrapper>
  );
}
