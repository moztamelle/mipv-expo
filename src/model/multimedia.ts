export interface Multimedia {
  id: number;
  titulo: string;
  tipo: 'AUDIO' | 'VIDEO';
  link: string;
  /** Link que se pode abrir (null se o texto guardado não for um endereço). */
  url: string | null;
  data_culto: string;
  tipo_culto_id: number;
  tipo_culto: string;
  filial_id: number;
  filial: string;
  pregador_id: number | null;
  pregador: string | null;
  pregador_nome: string | null;
  descricao: string | null;
  passagem: string | null;
  serie_id: number | null;
  serie: string | null;
  idioma: string | null;
  duracao: string | null;
  miniatura_url: string | null;
  /** Capa carregada (ficheiro da API): tem prioridade sobre miniatura_url. */
  capa: string | null;
  estado: 'RASCUNHO' | 'PUBLICADO' | 'INATIVO';
  etiquetas: string[];
  provider: 'YOUTUBE' | 'FACEBOOK' | 'SOUNDCLOUD' | 'SPOTIFY' | 'GOOGLE_DRIVE' | 'OUTRO';
  embed_url: string | null;
  /** Endereço do som, para o leitor da app; null quando só há o leitor do serviço. */
  audio_url: string | null;
  publicado_em: string;
  publicado_por_nome: string | null;
}

export interface TipoCulto {
  id: number;
  nome: string;
  estado: 'ATIVO' | 'INATIVO';
}

export interface Serie {
  id: number;
  nome: string;
  descricao: string | null;
  imagem: string | null;
  total: number;
}
