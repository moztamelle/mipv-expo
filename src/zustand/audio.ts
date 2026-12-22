import { fileUrl } from '@/api/setup';
import type { Multimedia } from '@/model/multimedia';
import storage from '@/utils/storage';
import { type AudioPlayer, type AudioStatus, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { create } from 'zustand';

/** O leitor é um só para a app toda: o som continua ao mudar de ecrã. */
let player: AudioPlayer | null = null;
/** Onde começar, enquanto o som ainda não carregou; null depois de carregado. */
let pending: number | null = null;
let lastSaved = 0;
const MAX_SAVED = 50;

interface AudioState {
  item: Multimedia | null;
  position: number;
  duration: number;
  playing: boolean;
  /** Pediu-se para tocar (pode ainda estar a carregar). */
  wanted: boolean;
  buffering: boolean;
  ended: boolean;
  failed: boolean;
  /** Onde cada áudio ficou, em segundos. */
  saved: Record<string, number>;
  /** Prepara um áudio sem o tocar; não interrompe outro que esteja a tocar. */
  open: (item: Multimedia) => void;
  toggle: (item: Multimedia) => void;
  seek: (seconds: number) => void;
  close: () => void;
}

const useAudio = create<AudioState>((set, get) => {
  const restored = storage.get('AUDIO').then((text) => {
    try {
      set({ saved: { ...JSON.parse(text ?? '{}'), ...get().saved } });
    } catch {
      // Registo estragado: começa do início
    }
  });

  /** Guarda onde ficou; no princípio e no fim não há nada a retomar. */
  const save = () => {
    const { item, position, duration, saved } = get();
    if (!item || pending !== null || !duration) return;
    const { [item.id]: _old, ...rest } = saved;
    const keep = position >= 5 && duration - position > 20;
    const others = Object.entries(rest).slice(0, MAX_SAVED - 1);
    const next = keep ? { ...Object.fromEntries(others), [item.id]: Math.floor(position) } : rest;
    lastSaved = position;
    set({ saved: next });
    void storage.set('AUDIO', JSON.stringify(next)).catch(() => undefined);
  };

  const start = () => {
    const { item } = get();
    if (!player || !item) return;
    const artworkUrl = item.capa ? fileUrl(item.capa) : item.miniatura_url;
    player.play();
    player.setActiveForLockScreen(true, { title: item.titulo, artist: item.pregador ?? item.tipo_culto, ...(artworkUrl ? { artworkUrl } : {}) }, { showSeekBackward: true, showSeekForward: true });
  };

  const update = (s: AudioStatus) => {
    const { item, wanted } = get();
    if (!item) return;
    if (['idle', 'failed'].includes(s.playbackState)) return set({ failed: true, playing: false, buffering: false, wanted: false });
    if (pending !== null) {
      if (!s.duration) return;
      const at = pending;
      pending = null;
      if (at > 0) void player?.seekTo(at);
      set({ duration: s.duration, position: at, buffering: false });
      if (wanted) start();
      return;
    }
    const ended = s.playbackState === 'ended';
    const stopped = !s.playing && !s.isBuffering;
    const paused = get().playing && stopped;
    // Pausa e "continuar" também podem vir da notificação
    set({ position: s.currentTime, duration: s.duration || get().duration, playing: s.playing, buffering: s.isBuffering, ended, failed: false, wanted: s.playing || (wanted && !stopped) });
    if (ended || paused || Math.abs(s.currentTime - lastSaved) >= 5) save();
  };

  const load = async (item: Multimedia, wanted: boolean, from?: number) => {
    save();
    player?.pause();
    pending = 0;
    set({ item, wanted, position: from ?? get().saved[item.id] ?? 0, duration: 0, playing: false, buffering: true, ended: false, failed: false });
    await restored;
    if (get().item !== item) return;
    pending = from ?? get().saved[item.id] ?? 0;
    lastSaved = pending;
    set({ position: pending });
    if (!player) {
      await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
      player ??= createAudioPlayer(null, { updateInterval: 500 });
      player.addListener('playbackStatusUpdate', update);
      if (get().item !== item) return;
    }
    player.replace(item.audio_url);
  };

  return {
    item: null,
    position: 0,
    duration: 0,
    playing: false,
    wanted: false,
    buffering: false,
    ended: false,
    failed: false,
    saved: {},
    open: (item) => {
      const now = get();
      if (now.item?.id !== item.id && !now.playing && !now.wanted) void load(item, false);
    },
    toggle: (item) => {
      const now = get();
      if (now.item?.id !== item.id) return void load(item, true);
      if (now.failed) return void load(item, true, now.position);
      if (now.playing || now.wanted) {
        set({ wanted: false });
        player?.pause();
        return;
      }
      set({ wanted: true });
      // Ainda a carregar: começa sozinho quando estiver pronto
      if (pending !== null) return;
      if (now.ended) void player?.seekTo(0);
      start();
    },
    seek: (seconds) => {
      const { duration } = get();
      if (!duration) return;
      const to = Math.max(0, Math.min(seconds, duration - 1));
      set({ position: to });
      void player?.seekTo(to);
      save();
    },
    close: () => {
      save();
      player?.pause();
      player?.clearLockScreenControls();
      set({ item: null, playing: false, wanted: false });
    },
  };
});

export default useAudio;
