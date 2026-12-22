import { create } from 'zustand';

interface Options {
  title: string;
  message?: string;
  /** Diz a acção ("Cancelar participação"), não "OK". */
  confirmLabel: string;
  /** Sem texto, só há o botão de confirmar (aviso). */
  cancelLabel?: string;
  danger?: boolean;
}

interface DialogState {
  request: (Options & { resolve: (ok: boolean) => void }) | null;
  answer: (ok: boolean) => void;
}

export const useDialog = create<DialogState>((set, get) => ({
  request: null,
  answer: (ok) => {
    get().request?.resolve(ok);
    set({ request: null });
  },
}));

const open = (options: Options) =>
  new Promise<boolean>((resolve) => {
    useDialog.getState().request?.resolve(false);
    useDialog.setState({ request: { ...options, resolve } });
  });

/** Pergunta antes de uma acção que não se desfaz ou se faz por engano. */
export const confirmAction = (options: Omit<Options, 'cancelLabel'>) => open({ ...options, cancelLabel: 'Voltar' });

export const showInfo = (title: string, message?: string) => open({ title, message, confirmLabel: 'Entendi' });
