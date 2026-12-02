import { valorPorExtenso } from '../lib/extenso';
import { quebrar, seguro } from '../lib/doc-pdf';

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export async function run(
  input: File[] | Record<string, unknown>,
  _options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const o = input as Record<string, string | number>;
  const s = (k: string) => String(o[k] ?? '').trim();
  const valor = Number(o.valor);
  if (!(valor > 0)) throw new Error('Digite o valor do recibo (maior que zero).');
  if (!s('pagador')) throw new Error('Digite o nome de quem pagou.');
  if (!s('recebedor')) throw new Error('Digite o nome de quem recebeu.');
  if (!s('referente')) throw new Error('Escreva o motivo do pagamento (por exemplo: aluguel de março).');
  const extenso = valorPorExtenso(valor);

  onProgress(0.2, 'Montando o recibo…');
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const pdf = await PDFDocument.create();
  pdf.setTitle('Recibo'); pdf.setCreator('Arquivo Livre');
  const page = pdf.addPage([595, 842]);
  const reg = await pdf.embedFont(StandardFonts.Helvetica);
  const neg = await pdf.embedFont(StandardFonts.HelveticaBold);
  const L = 60, W = 475;
  let y = 770;
  const linhas = (txt: string, font = reg, size = 13, gap = 6) => {
    for (const l of quebrar(font, size, txt, W)) { page.drawText(l, { x: L, y, size, font, color: rgb(0.1, 0.1, 0.1) }); y -= size + gap; }
  };

  page.drawText('RECIBO', { x: L, y, size: 28, font: neg, color: rgb(0.1, 0.1, 0.1) });
  const v = seguro(brl(valor).replace(/ /g, ' '));
  page.drawText(v, { x: L + W - neg.widthOfTextAtSize(v, 20), y: y + 4, size: 20, font: neg });
  y -= 20;
  page.drawLine({ start: { x: L, y }, end: { x: L + W, y }, thickness: 1.5, color: rgb(0.1, 0.1, 0.1) });
  y -= 36;

  const doc = (k: string) => (s(k) ? `, documento ${s(k)}` : '');
  linhas(`Recebi de ${s('pagador')}${doc('docPagador')}, a quantia de ${v} (${extenso}), referente a ${s('referente')}.`, reg, 14, 8);
  y -= 8;
  linhas('Por ser verdade, firmo o presente recibo, dando plena quitação do valor recebido.', reg, 14, 8);
  y -= 30;
  const data = s('data') || new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  linhas(s('cidade') ? `${s('cidade')}, ${data}.` : `${data}.`, reg, 14, 8);
  y -= 70;
  page.drawLine({ start: { x: L, y }, end: { x: L + 280, y }, thickness: 1, color: rgb(0.1, 0.1, 0.1) });
  y -= 18;
  linhas(s('recebedor'), neg, 13, 4);
  if (s('docRecebedor')) linhas(`Documento: ${s('docRecebedor')}`, reg, 12, 4);
  page.drawText('Recibo simples. Não é nota fiscal e não substitui a nota fiscal, quando ela for obrigatória.', { x: L, y: 50, size: 9, font: reg, color: rgb(0.4, 0.4, 0.4) });

  onProgress(0.9, 'Salvando o PDF…');
  const bytes = await pdf.save();
  onProgress(1, 'Pronto!');
  return [{ name: 'recibo.pdf', blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }) }];
}
