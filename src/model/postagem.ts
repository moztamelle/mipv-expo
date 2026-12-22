export interface FotoPostagem {
  id: number;
  imagem: string;
  descricao: string | null;
}

/** Postagem: título, texto, foto de capa e galeria (substituiu os anúncios). */
export interface Postagem {
  id: number;
  titulo: string;
  descricao: string;
  capa: string | null;
  estado: 'RASCUNHO' | 'PUBLICADO';
  publicado_em: string | null;
  criado_em: string;
  total_fotos: number;
  /** Só no detalhe. */
  fotos?: FotoPostagem[];
}
