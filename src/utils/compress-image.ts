import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Nenhuma imagem enviada à API passa deste tamanho. */
export const MAX_IMAGEM_BYTES = 500 * 1024;

/** Bytes do ficheiro a partir do base64 (sem depender de outro módulo). */
const bytesDe = (base64: string) => Math.floor((base64.length * 3) / 4) - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);

/**
 * Reduz uma imagem a JPEG até 500 KB: primeiro baixa a qualidade, depois as dimensões.
 * maxSide: lado maior inicial em píxeis. Devolve o endereço da imagem reduzida no aparelho.
 */
export async function compressImage(uri: string, maxSide = 1920): Promise<string> {
  const original = await ImageManipulator.manipulate(uri).renderAsync();
  const maior = Math.max(original.width, original.height);
  let lado = Math.min(maxSide, maior);
  let qualidade = 0.85;
  let ultimo = uri;
  for (let tentativa = 0; tentativa < 15; tentativa++) {
    const ctx = ImageManipulator.manipulate(uri);
    if (maior > lado) ctx.resize(original.width >= original.height ? { width: Math.round(lado) } : { height: Math.round(lado) });
    const saved = await (await ctx.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: qualidade, base64: true });
    ultimo = saved.uri;
    if (bytesDe(saved.base64 ?? '') <= MAX_IMAGEM_BYTES) return saved.uri;
    // A qualidade desce até 0,5; a partir daí, a imagem encolhe 20% de cada vez
    if (qualidade > 0.55) qualidade -= 0.1;
    else lado *= 0.8;
  }
  return ultimo;
}
