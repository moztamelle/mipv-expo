import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import { useAsync } from '@/hooks/use-async';
import useRefreshOnFocus from '@/hooks/use-refresh-on-focus';
import type { EventoDetalhe } from '@/model/evento';
import type { Familia } from '@/model/familia';
import useAppInfo from '@/zustand/app-info';
import { formatDateTime } from '@/utils/format';
import { confirmAction, showInfo } from '@/zustand/dialog';
import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';

/** A data limite para participar já passou (a hora vê-se no momento, porque o ecrã pode estar aberto há muito). */
export const prazoTerminou = (e: Pick<EventoDetalhe, 'prazo_inscricao'>) => !!e.prazo_inscricao && new Date(e.prazo_inscricao) <= new Date();

/** Detalhe do evento e tudo o que o fiel pode fazer nele. */
export default function useEvento(id: number) {
  const navigation = useNavigation();
  const user = useAppInfo((s) => s.user);
  const query = useAsync(() => api.get<EventoDetalhe>(`/api/eventos/${id}`), [id, user?.id]);
  useRefreshOnFocus(query.reload);
  const [busy, setBusy] = useState<'participar' | 'interesse' | 'cancelar' | null>(null);
  /** Painel para escolher quem vai (null: fechado). eu: a pessoa aparece já marcada. */
  const [familia, setFamilia] = useState<{ tutelados: Familia['tutelados']; eu: boolean } | null>(null);
  const evento = query.data;

  const run = async (kind: NonNullable<typeof busy>, call: () => ReturnType<typeof api.post>, done: string) => {
    setBusy(kind);
    const r = await call();
    setBusy(null);
    setFamilia(null);
    if (r.ok) void showInfo(done);
    else void showInfo('Não foi possível concluir', errorMessage(r.error));
    // Também depois de um erro: as vagas podem ter mudado
    await query.reload();
  };

  /** Depois da data limite ninguém se inscreve: explica-o a quem tenta. */
  const encerrou = () => {
    if (!evento?.prazo_inscricao || !prazoTerminou(evento)) return false;
    void showInfo('Manifestações de interesse encerradas', `Já não é possível adicionar a sua participação. A data limite era ${formatDateTime(evento.prazo_inscricao)}.`);
    return true;
  };

  const requireLogin = async () => {
    if (user) return true;
    const entrar = await confirmAction({
      title: 'É preciso ter conta',
      message: 'Entre ou crie a sua conta para se inscrever neste evento.',
      confirmLabel: 'Entrar ou criar conta',
    });
    if (entrar) navigation.navigate('Login');
    return false;
  };

  const participar = (tutelados: number[], eu = true) =>
    run(
      'participar',
      () => api.post(`/api/eventos/${id}/participar`, { tutelados, eu }),
      evento?.minha_inscricao?.estado === 'PARTICIPA' ? 'Inscrição actualizada' : eu ? 'Inscrição feita. Contamos consigo!' : 'Tutelados inscritos',
    );

  /** "Tutelados Participantes": escolher os tutelados, com ou sem a própria pessoa (por exemplo, num evento de crianças). */
  const abrirTutelados = async () => {
    if (!evento || encerrou() || !(await requireLogin())) return;
    setBusy('participar');
    const r = await api.get<Familia>('/api/familia');
    setBusy(null);
    if (!r.ok) return void showInfo('Não foi possível concluir', errorMessage(r.error));
    if (!r.data.tutelados.length) return void showInfo('Ainda não tem tutelados', 'Adicione-os em Perfil → A minha família.');
    const m = evento.minha_inscricao;
    setFamilia({ tutelados: r.data.tutelados, eu: m?.estado === 'PARTICIPA' ? m.titular_participa : false });
  };

  /** Com tutelados (e se o evento os aceitar), escolhe-se primeiro quem vai. */
  const abrirParticipar = async () => {
    if (!evento || encerrou() || !(await requireLogin())) return;
    if (evento.permite_tutelados) {
      setBusy('participar');
      const r = await api.get<Familia>('/api/familia');
      setBusy(null);
      if (!r.ok) return void showInfo('Não foi possível concluir', errorMessage(r.error));
      if (r.data.tutelados.length) return setFamilia({ tutelados: r.data.tutelados, eu: true });
    }
    const ok = await confirmAction({ title: 'Participar neste evento?', message: evento.titulo, confirmLabel: 'Sim, vou participar' });
    if (ok) await participar([]);
  };

  const interesse = async () => {
    if (!encerrou() && (await requireLogin())) await run('interesse', () => api.post(`/api/eventos/${id}/interesse`), 'Interesse registado. Avisamos na véspera.');
  };

  const cancelar = async () => {
    const participa = evento?.minha_inscricao?.estado === 'PARTICIPA';
    const soTutelados = participa && evento?.minha_inscricao?.titular_participa === false;
    const comTutelados = participa && !!evento?.minha_inscricao?.tutelados.length;
    const ok = await confirmAction({
      title: soTutelados ? 'Cancelar a inscrição dos tutelados?' : participa ? 'Cancelar participação?' : 'Retirar interesse?',
      message: comTutelados && !soTutelados ? 'A inscrição dos seus tutelados neste evento também é cancelada.' : undefined,
      confirmLabel: soTutelados ? 'Cancelar inscrição' : participa ? 'Cancelar participação' : 'Retirar interesse',
      danger: true,
    });
    if (ok) await run('cancelar', () => api.delete(`/api/eventos/${id}/inscricao`), soTutelados ? 'Inscrição cancelada' : participa ? 'Participação cancelada' : 'Interesse retirado');
  };

  return { ...query, evento, user, busy, familia, fecharFamilia: () => setFamilia(null), participar, abrirParticipar, abrirTutelados, interesse, cancelar };
}
