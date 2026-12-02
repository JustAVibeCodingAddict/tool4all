import { abrirComPdfjs } from '../lib/pdf-pdfjs';
import { semExt, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(input: unknown, _o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const doc = await abrirComPdfjs(file);
  const paginas: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    onProgress((n - 1) / doc.numPages, `Lendo página ${n} de ${doc.numPages}…`);
    const { items } = await (await doc.getPage(n)).getTextContent();
    let t = '';
    for (const it of items) if ('str' in it) t += it.str + (it.hasEOL ? '\n' : '');
    paginas.push(t.trim());
  }
  const texto = paginas.join('\n\n').trim();
  if (!texto) throw new Error('Este PDF não tem texto para copiar: parece uma foto ou um documento escaneado. Para esse caso vai ser preciso o “Ler texto de PDF escaneado (OCR)”, em breve.');
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}.txt`, blob: new Blob([texto], { type: 'text/plain;charset=utf-8' }) }];
}
