import { abrirPdf, pdfBlob, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(input: unknown, _o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const files = input as File[];
  if (files.length < 2) throw new Error('Escolha pelo menos 2 PDFs para juntar.');
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Juntando ${i + 1} de ${files.length}…`);
    let doc;
    try { doc = await abrirPdf(f); } catch (e) { throw new Error(`${f.name}: ${(e as Error).message}`); }
    for (const p of await out.copyPages(doc, doc.getPageIndices())) out.addPage(p);
  }
  onProgress(0.95, 'Salvando…');
  const bytes = await out.save();
  onProgress(1, 'Pronto!');
  return [{ name: 'juntado.pdf', blob: pdfBlob(bytes) }];
}
