import { abrirPdf, lerPaginas, pdfBlob, semExt, zipar, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const { PDFDocument } = await import('pdf-lib');
  const src = await abrirPdf(file);
  const total = src.getPageCount();
  const cada = !!o.cada;
  const texto = String(o.paginas ?? '').trim();
  if (!cada && !texto) throw new Error('Escreva quais páginas você quer (por exemplo 1-3, 5) ou marque “cada página em um arquivo”.');
  const grupos = cada ? src.getPageIndices().map((i) => [i]) : [lerPaginas(texto, total)];
  const saidas: Saida = [];
  for (const [g, idx] of grupos.entries()) {
    onProgress(g / grupos.length, `Criando arquivo ${g + 1} de ${grupos.length}…`);
    const doc = await PDFDocument.create();
    for (const p of await doc.copyPages(src, idx)) doc.addPage(p);
    const nome = cada ? `pagina_${g + 1}.pdf` : `paginas_${texto.replace(/\s+/g, '').replace(/[,;]/g, '_')}.pdf`;
    saidas.push({ name: nome, blob: pdfBlob(await doc.save()) });
  }
  onProgress(1, 'Pronto!');
  if (saidas.length === 1) return saidas;
  return [{ name: `${semExt(file.name)}_paginas.zip`, blob: await zipar(saidas) }];
}
