import { abrir, desenhar, salvar, nomeBase, EXT, type Tipo } from '../lib/imagem-comum';

export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const files = input as File[];
  const tipo = (options.formato as Tipo) ?? 'image/jpeg';
  const q = Math.min(100, Math.max(1, Number(options.qualidade) || 90)) / 100;
  const out = [];
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Convertendo foto ${i + 1} de ${files.length}…`);
    const bmp = await abrir(f);
    const { c } = desenhar(bmp, bmp.width, bmp.height, tipo === 'image/jpeg');
    bmp.close();
    out.push({ name: `${nomeBase(f)}_convertida.${EXT[tipo]}`, blob: await salvar(c, tipo, q) });
  }
  onProgress(1, 'Pronto!');
  return out;
}
