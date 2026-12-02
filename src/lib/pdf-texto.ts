// Lê as páginas do PDF como itens com posição, tamanho e estilo (usado por PDF→Word e PDF→Excel).
import { abrirComPdfjs } from './pdf-pdfjs';
import { itensDaPagina, type Item } from './pdf-layout';

export const MSG_SEM_TEXTO = 'Este PDF não tem texto para converter: parece uma foto ou um documento escaneado. Primeiro use a ferramenta “Ler texto de escaneado (OCR)” e depois converta o PDF que ela gerar.';

export async function lerPaginas(file: File, onProgress: (f: number, l: string) => void): Promise<Item[][]> {
  const doc = await abrirComPdfjs(file);
  const paginas: Item[][] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    onProgress(0.9 * ((n - 1) / doc.numPages), `Lendo página ${n} de ${doc.numPages}…`);
    const page = await doc.getPage(n);
    const { items } = await page.getTextContent();
    await page.getOperatorList().catch(() => undefined); // carrega as fontes para sabermos o nome (negrito/itálico)
    const nome = (f: string) => { try { return String(page.commonObjs.get(f)?.name ?? ''); } catch { return ''; } };
    paginas.push(itensDaPagina(items, (f) => /bold|black|heavy/i.test(nome(f)), (f) => /italic|oblique/i.test(nome(f))));
  }
  if (!paginas.some((p) => p.some((i) => i.str.trim()))) throw new Error(MSG_SEM_TEXTO);
  return paginas;
}
