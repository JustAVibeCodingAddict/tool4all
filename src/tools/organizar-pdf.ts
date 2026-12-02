import { abrirPdf, pdfBlob, semExt, type Progresso, type Saida } from '../lib/pdf-util';

/** input: { file, paginas: [{ i: posição original (de 0), giro: 0|90|180|270 }] } na ordem final; página que não está na lista é apagada. */
export async function run(input: unknown, _o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const { file, paginas } = input as { file: File; paginas: { i: number; giro: number }[] };
  if (!paginas.length) throw new Error('Você apagou todas as páginas. Deixe pelo menos uma.');
  const { PDFDocument, degrees } = await import('pdf-lib');
  const src = await abrirPdf(file);
  onProgress(0.3, 'Montando o novo PDF…');
  const out = await PDFDocument.create();
  const copias = await out.copyPages(src, paginas.map((p) => p.i));
  copias.forEach((pg, k) => {
    pg.setRotation(degrees((pg.getRotation().angle + paginas[k].giro) % 360));
    out.addPage(pg);
  });
  onProgress(0.9, 'Salvando…');
  const bytes = await out.save();
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}_organizado.pdf`, blob: pdfBlob(bytes) }];
}
