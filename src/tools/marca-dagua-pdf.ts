import { abrirPdf, pdfBlob, semExt, telaParaPdf, textoSeguro, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const { StandardFonts, rgb, degrees } = await import('pdf-lib');
  const doc = await abrirPdf(file);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const texto = textoSeguro(font, String(o.texto ?? '').trim().replace(/\s+/g, ' '));
  if (!texto) throw new Error('Escreva o texto da marca d’água, por exemplo CÓPIA.');
  const hex = /^#([0-9a-f]{6})$/i.exec(String(o.cor ?? '#888888'))?.[1] ?? '888888';
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const opacity = Number(o.opacidade) || 0.3;
  const diag = o.diagonal !== false;
  const pages = doc.getPages();
  for (const [i, page] of pages.entries()) {
    if (i % 20 === 0) onProgress(i / pages.length, `Marcando página ${i + 1} de ${pages.length}…`);
    const { width: W, height: H } = page.getSize();
    const rot = page.getRotation().angle;
    const [width, height] = rot % 180 ? [H, W] : [W, H]; // tamanho como se vê na tela
    const ang = diag ? Math.atan2(height, width) : 0;
    // o texto ocupa ~70% do comprimento disponível (diagonal ou largura)
    const disp = (diag ? Math.hypot(width, height) : width) * 0.7;
    const size = Math.min(disp / font.widthOfTextAtSize(texto, 1), 160);
    const w = font.widthOfTextAtSize(texto, size);
    // o texto gira em volta do ponto de partida: recua metade do comprimento e desce meia altura para ficar no centro
    const u = width / 2 - (w / 2) * Math.cos(ang) + size * 0.35 * Math.sin(ang);
    const v = height - (height / 2 - (w / 2) * Math.sin(ang) - size * 0.35 * Math.cos(ang));
    const { x, y } = telaParaPdf(u, v, W, H, rot);
    page.drawText(texto, { x, y, size, font, color: rgb(r, g, b), opacity, rotate: degrees((ang * 180) / Math.PI + rot) });
  }
  onProgress(0.95, 'Salvando…');
  const bytes = await doc.save();
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}_marca.pdf`, blob: pdfBlob(bytes) }];
}
