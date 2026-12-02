import { pdfBlob, textoSeguro, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(_input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const bruto = String(o.texto ?? '');
  if (!bruto.trim()) throw new Error('Escreva ou cole o texto primeiro.');
  const doc = await PDFDocument.create();
  const [reg, neg] = {
    times: [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold],
    courier: [StandardFonts.Courier, StandardFonts.CourierBold],
  }[String(o.fonte)] ?? [StandardFonts.Helvetica, StandardFonts.HelveticaBold];
  const font = await doc.embedFont(reg);
  const bold = await doc.embedFont(neg);
  const size = Number(o.tamanho) || 12;
  const [W, H, M] = [595.28, 841.89, 64];
  const lh = size * 1.4;
  const larg = W - 2 * M;
  const titulo = textoSeguro(bold, String(o.titulo ?? '').trim());

  // quebra de linha por palavra; palavra maior que a linha é cortada
  const linhas: { t: string; b?: boolean }[] = [];
  if (titulo) linhas.push({ t: titulo, b: true }, { t: '' });
  for (const par of textoSeguro(font, bruto).replace(/\r\n?/g, '\n').split('\n')) {
    let atual = '';
    for (const pal of par.split(' ')) {
      let p = pal;
      while (font.widthOfTextAtSize(p, size) > larg) {
        let k = p.length;
        while (k > 1 && font.widthOfTextAtSize(p.slice(0, k), size) > larg) k--;
        if (atual) { linhas.push({ t: atual }); atual = ''; }
        linhas.push({ t: p.slice(0, k) }); p = p.slice(k);
      }
      const tent = atual ? `${atual} ${p}` : p;
      if (atual && font.widthOfTextAtSize(tent, size) > larg) { linhas.push({ t: atual }); atual = p; } else atual = tent;
    }
    linhas.push({ t: atual });
  }
  let page = doc.addPage([W, H]);
  let y = H - M;
  for (const [i, l] of linhas.entries()) {
    if (y - size < M) { page = doc.addPage([W, H]); y = H - M; }
    if (i % 200 === 0) onProgress(i / linhas.length, 'Montando as páginas…');
    if (l.t) page.drawText(l.t, { x: M, y: y - size, size: l.b ? size + 4 : size, font: l.b ? bold : font, color: rgb(0, 0, 0) });
    y -= lh;
  }
  const bytes = await doc.save();
  onProgress(1, 'Pronto!');
  return [{ name: 'texto.pdf', blob: pdfBlob(bytes) }];
}
