import { abrirPdf, pdfBlob, semExt, telaParaPdf, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const { StandardFonts, rgb, degrees } = await import('pdf-lib');
  const doc = await abrirPdf(file);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const size = Number(o.tamanho) || 12;
  const inicio = Math.trunc(Number(o.inicio)) || 1;
  const pos = String(o.posicao ?? 'baixo-centro');
  const pages = doc.getPages();
  for (const [i, page] of pages.entries()) {
    if (i % 20 === 0) onProgress(i / pages.length, `Numerando página ${i + 1} de ${pages.length}…`);
    const n = i + inicio;
    const txt = o.formato === 'pagina-de' ? `Página ${n} de ${pages.length + inicio - 1}` : String(n);
    const { width: W, height: H } = page.getSize();
    const rot = page.getRotation().angle;
    const [width, height] = rot % 180 ? [H, W] : [W, H]; // tamanho como se vê na tela
    const w = font.widthOfTextAtSize(txt, size);
    const margem = 28;
    const u = pos.endsWith('esquerda') ? margem : pos.endsWith('direita') ? width - margem - w : (width - w) / 2;
    const v = pos.startsWith('cima') ? margem + size * 0.8 : height - margem;
    const { x, y } = telaParaPdf(u, v, W, H, rot);
    page.drawText(txt, { x, y, size, font, color: rgb(0, 0, 0), rotate: degrees(rot) });
  }
  onProgress(0.95, 'Salvando…');
  const bytes = await doc.save();
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}_numerado.pdf`, blob: pdfBlob(bytes) }];
}
