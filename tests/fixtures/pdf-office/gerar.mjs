// Gera os PDFs de exemplo: node tests/fixtures/pdf-office/gerar.mjs
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { writeFileSync } from 'node:fs';

const dir = new URL('./', import.meta.url);

{
  const pdf = await PDFDocument.create();
  const f = await pdf.embedFont(StandardFonts.Helvetica);
  const b = await pdf.embedFont(StandardFonts.HelveticaBold);
  const p1 = pdf.addPage([595, 842]);
  p1.drawText('Relatório de Ação', { x: 50, y: 780, size: 26, font: b });
  p1.drawText('Este é o primeiro parágrafo, com acentuação: coração, pão e açúcar.', { x: 50, y: 730, size: 12, font: f });
  p1.drawText('Ele continua na segunda linha do mesmo parágrafo.', { x: 50, y: 716, size: 12, font: f });
  p1.drawText('Segundo parágrafo, separado por mais espaço.', { x: 50, y: 670, size: 12, font: f });
  pdf.addPage([595, 842]).drawText('Texto da página dois.', { x: 50, y: 780, size: 12, font: f });
  writeFileSync(new URL('texto.pdf', dir), await pdf.save());
}
{
  const pdf = await PDFDocument.create();
  const f = await pdf.embedFont(StandardFonts.Helvetica);
  const p = pdf.addPage([595, 842]);
  [['Nome', 'Produto', 'Valor', 'CPF'], ['Ana Souza', 'Caneta', '1.234,56', '012.345.678-90'], ['Bia Lima', 'Caderno', '9,50', '111.222.333-44']].forEach((l, i) =>
    l.forEach((t, c) => p.drawText(t, { x: 50 + c * 130, y: 700 - i * 20, size: 12, font: f })));
  writeFileSync(new URL('tabela.pdf', dir), await pdf.save());
}
{
  const pdf = await PDFDocument.create();
  pdf.addPage([595, 842]);
  writeFileSync(new URL('vazio.pdf', dir), await pdf.save());
}
