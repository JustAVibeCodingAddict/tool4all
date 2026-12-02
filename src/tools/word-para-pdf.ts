import { paraPdf } from '../lib/office-motor';
import { pdfBlob, semExt, type Progresso, type Saida } from '../lib/pdf-util';

// Roda na tela (mainThread): o motor já trabalha no próprio worker.
export async function run(input: unknown, _o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [f] = input as File[];
  const pdf = await paraPdf(f, onProgress);
  onProgress(1, 'Pronto');
  return [{ name: `${semExt(f.name)}.pdf`, blob: pdfBlob(pdf) }];
}
