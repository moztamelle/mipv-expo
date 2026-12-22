import { calcSize } from '@/utils/normalize';
import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import { pickPhoto } from '@/utils/pick-photo';
import { confirmAction, showInfo } from '@/zustand/dialog';
import React, { useState } from 'react';
import { View } from 'react-native';
import Avatar from './Avatar';
import Button from './Button';

/** Foto de uma pessoa: escolher, trocar e remover. semRemover: só se pode trocar. */
export default function PhotoEditor({ name, photo, path, onChange, semRemover }: { name: string; photo: string | null; path: string; onChange: (foto: string | null) => void; semRemover?: boolean }) {
  const [busy, setBusy] = useState(false);
  const choose = async () => {
    try {
      const uri = await pickPhoto();
      if (!uri) return;
      setBusy(true);
      const r = await api.upload<{ foto: string }>(path, 'foto', uri);
      if (r.ok) onChange(r.data.foto);
      else void showInfo('Não foi possível guardar a foto', errorMessage(r.error));
    } catch {
      void showInfo('Não foi possível abrir esta foto', 'Escolha outra.');
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!(await confirmAction({ title: 'Remover a foto?', confirmLabel: 'Remover foto', danger: true }))) return;
    const r = await api.delete(path);
    if (r.ok) onChange(null);
    else void showInfo('Não foi possível remover a foto', errorMessage(r.error));
  };
  return (
    <View className="flex-row items-center gap-[16pxw]">
      <Avatar name={name} photo={photo} size={calcSize(84, 'w')} />
      <View className="flex-1 gap-[8pxh]">
        <Button compact title={photo ? 'Trocar foto' : 'Escolher foto'} icon="camera" variant="light" loading={busy} onPress={() => void choose()} />
        {photo && !semRemover && <Button compact title="Remover foto" variant="ghost" onPress={() => void remove()} />}
      </View>
    </View>
  );
}
