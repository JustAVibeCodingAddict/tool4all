// Gera escaneado.pdf (imagem de texto em português, sem texto no PDF), escaneado.jpg e com-senha.pdf (senha "1234").
// node tests/fixtures/pdf/gerar-escaneado.mjs  (usa o chromium do Playwright e o qpdf-wasm do node_modules)
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { writeFileSync, readFileSync } from 'node:fs';
const out = 'tests/fixtures/pdf/';
const b = await chromium.launch(); const pg = await b.newPage();
const b64 = await pg.evaluate(() => {
  const c = document.createElement('canvas'); c.width = 1240; c.height = 700;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#000'; x.font = 'bold 64px Arial, sans-serif';
  ['Certidão de Nascimento', 'Maria da Conceição Silva', 'Nascida em São Paulo', 'Documento número 12345'].forEach((t, i) => x.fillText(t, 60, 120 + i * 130));
  return c.toDataURL('image/jpeg', 0.8).split(',')[1];
});
await b.close();
const jpg = Buffer.from(b64, 'base64'); writeFileSync(out + 'escaneado.jpg', jpg);
const d = await PDFDocument.create(); const im = await d.embedJpg(jpg);
d.addPage([620, 350]).drawImage(im, { x: 0, y: 0, width: 620, height: 350 });
writeFileSync(out + 'escaneado.pdf', await d.save());
// PDF com senha: qpdf do node_modules
const { default: criar } = await import('@neslinesli93/qpdf-wasm');
const q = await criar({ locateFile: () => 'node_modules/@neslinesli93/qpdf-wasm/dist/qpdf.wasm', print() {}, printErr() {} });
q.FS.writeFile('/a.pdf', readFileSync(out + 'a.pdf'));
q.callMain(['--encrypt', '1234', '1234', '256', '--', '/a.pdf', '/s.pdf']);
writeFileSync(out + 'com-senha.pdf', q.FS.readFile('/s.pdf'));
