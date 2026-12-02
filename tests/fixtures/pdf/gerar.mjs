// Gera os PDFs de exemplo (feitos por nós, sem conteúdo de terceiros): node tests/fixtures/pdf/gerar.mjs
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { writeFileSync } from 'node:fs';
const out = 'tests/fixtures/pdf/';
async function make(name, textos) {
  const d = await PDFDocument.create(); const f = await d.embedFont(StandardFonts.Helvetica);
  for (const t of textos) { const p = d.addPage([300, 400]); p.drawText(t, { x: 30, y: 350, size: 16, font: f }); }
  writeFileSync(out + name, await d.save());
}
await make('a.pdf', ['Documento A pagina 1', 'Documento A pagina 2']);
await make('b.pdf', ['Documento B unica pagina']);
await make('tres-paginas.pdf', ['Pagina um: ação', 'Pagina dois', 'Pagina tres']);
const d = await PDFDocument.create(); const f = await d.embedFont(StandardFonts.Helvetica);
const p = d.addPage([300, 400]); const form = d.getForm();
p.drawText('Nome:', { x: 30, y: 350, size: 12, font: f });
const tf = form.createTextField('nome'); tf.addToPage(p, { x: 80, y: 340, width: 180, height: 24 });
const cb = form.createCheckBox('aceito'); cb.addToPage(p, { x: 30, y: 300, width: 18, height: 18 });
writeFileSync(out + 'formulario.pdf', await d.save());
// Página girada 90° (como PDF escaneado de lado)
const g = await PDFDocument.create(); const gf = await g.embedFont(StandardFonts.Helvetica);
const gp = g.addPage([300, 400]); gp.drawText('Pagina girada', { x: 30, y: 350, size: 16, font: gf });
gp.setRotation((await import('pdf-lib')).degrees(90));
writeFileSync(out + 'girado.pdf', await g.save());
