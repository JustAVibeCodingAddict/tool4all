import { gs } from '../lib/pdf-motores';
import { pdfBlob, semExt, type Progresso, type Saida } from '../lib/pdf-util';

const MB = 1024 * 1024;
// Do mais suave ao mais forte: para na primeira que couber.
const NIVEIS = [
  ['-dPDFSETTINGS=/ebook'],
  ['-dPDFSETTINGS=/screen'],
  ['-dPDFSETTINGS=/screen', '-dDownsampleColorImages=true', '-dColorImageResolution=60', '-dDownsampleGrayImages=true', '-dGrayImageResolution=60'],
  ['-dPDFSETTINGS=/screen', '-dDownsampleColorImages=true', '-dColorImageResolution=36', '-dDownsampleGrayImages=true', '-dGrayImageResolution=36', '-dDownsampleMonoImages=true', '-dMonoImageResolution=100', '-dJPEGQ=30'],
];

export async function run(input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const alvoMB = o.alvo === 'outro' ? Number(o.outro) : Number(o.alvo);
  if (!(alvoMB > 0)) throw new Error('Escreva o tamanho máximo em MB, por exemplo 10.');
  const alvo = alvoMB * MB, base = semExt(file.name), rotulo = String(alvoMB).replace('.', '_');
  if (file.size <= alvo) { onProgress(1, 'Já cabe no tamanho pedido.'); return [{ name: `${base}_${rotulo}mb.pdf`, blob: file, nota: `Este PDF já cabia em ${rotulo.replace('_', ',')} MB, então não mudei nada.` }]; }
  const dados = new Uint8Array(await file.arrayBuffer());
  let melhor: Uint8Array | undefined;
  for (const [i, nivel] of NIVEIS.entries()) {
    onProgress(i / NIVEIS.length, i ? `Ainda grande: tentando mais compressão (${i + 1} de ${NIVEIS.length})…` : 'Diminuindo o PDF…');
    let saida: Uint8Array;
    try { saida = await gs(dados, nivel); }
    catch (e) {
      if (melhor) break;
      throw new Error(e instanceof RangeError || /memory|alloc/i.test(String(e))
        ? 'Faltou memória neste aparelho para um PDF tão grande. Tente num computador.'
        : 'Não consegui diminuir este PDF. Ele pode estar danificado ou ter senha; tente com outro arquivo.');
    }
    if (!melhor || saida.length < melhor.length) melhor = saida;
    if (melhor.length <= alvo) break;
  }
  onProgress(1, 'Pronto!');
  if (!melhor || melhor.length >= file.size) throw new Error('Este PDF já está o menor possível: não consegui diminuir mais.');
  if (melhor.length > alvo) {
    const tam = (melhor.length / MB).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
    return [{ name: `${base}_menor_possivel.pdf`, blob: pdfBlob(melhor),
      nota: `Não coube em ${rotulo.replace('_', ',')} MB: o menor que consegui foi ${tam} MB. Tente dividir o PDF (ferramenta “Separar PDF”) ou diminuir as fotos antes.` }];
  }
  return [{ name: `${base}_${rotulo}mb.pdf`, blob: pdfBlob(melhor) }];
}
