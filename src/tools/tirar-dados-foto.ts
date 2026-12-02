import { abrir, desenhar, salvar, nomeBase, tipoDe, EXT } from '../lib/imagem-comum';

// Recodificar pelo canvas não leva EXIF, GPS nem miniatura. A orientação já vem aplicada em abrir().
export async function run(input: File[] | Record<string, unknown>, _options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const files = input as File[];
  const out = [];
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Limpando foto ${i + 1} de ${files.length}…`);
    const bmp = await abrir(f);
    const tipo = tipoDe(f);
    const { c } = desenhar(bmp, bmp.width, bmp.height, tipo === 'image/jpeg');
    bmp.close();
    out.push({ name: `${nomeBase(f)}_sem_dados.${EXT[tipo]}`, blob: await salvar(c, tipo, 0.95) });
  }
  onProgress(1, 'Pronto!');
  return out;
}
