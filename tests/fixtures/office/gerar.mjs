// Gera os arquivos de exemplo de Office: `node tests/fixtures/office/gerar.mjs`
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, HeadingLevel, PageBreak, WidthType } from 'docx';
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

// PNG 120x80 gradiente, gerado na mão (sem dependência).
function png(w, h) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = x * 2; raw[o + 1] = y * 3; raw[o + 2] = 160; }
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const filhos = [];
for (let p = 1; p <= 5; p++) {
  filhos.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(`Capítulo ${p} do relatório`)] }));
  filhos.push(new Paragraph({ children: [new TextRun('Ação, coração e pão: texto com acentuação do português. '.repeat(25))] }));
  if (p === 2) {
    filhos.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [['Item', 'Quantidade', 'Preço'], ['Caneta', '10', 'R$ 2,50'], ['Caderno', '4', 'R$ 18,90']].map((l) => new TableRow({ children: l.map((c) => new TableCell({ children: [new Paragraph(c)] })) })) }));
  }
  if (p === 3) filhos.push(new Paragraph({ children: [new ImageRun({ type: 'png', data: png(120, 80), transformation: { width: 240, height: 160 } })] }));
  if (p < 5) filhos.push(new Paragraph({ children: [new PageBreak()] }));
}
writeFileSync(new URL('./relatorio.docx', import.meta.url), await Packer.toBuffer(new Document({ sections: [{ children: filhos }] })));

// Planilha (xlsx) e apresentação (odp, montada à mão: o motor abre pelo conteúdo).
const XLSX = await import('xlsx');
const { zipSync, strToU8 } = await import('fflate');
const ws = XLSX.utils.aoa_to_sheet([['Produto', 'Qtd', 'Preço'], ...Array.from({ length: 30 }, (_, i) => [`Produto ${i + 1}`, i + 1, (i + 1) * 2.5])]);
const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Vendas');
writeFileSync(new URL('./planilha.xlsx', import.meta.url), XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
const NS = 'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"';
const slide = (n, t) => `<draw:page draw:name="s${n}"><draw:frame svg:x="2cm" svg:y="2cm" svg:width="20cm" svg:height="4cm"><draw:text-box><text:p>${t}</text:p></draw:text-box></draw:frame></draw:page>`;
const MIME = 'application/vnd.oasis.opendocument.presentation';
writeFileSync(new URL('./apresentacao.odp', import.meta.url), zipSync({
  mimetype: [strToU8(MIME), { level: 0 }],
  'META-INF/manifest.xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="${MIME}"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>`),
  'content.xml': strToU8(`<?xml version="1.0" encoding="UTF-8"?><office:document-content ${NS} office:version="1.2"><office:body><office:presentation>${slide(1, 'Primeiro slide da apresentação')}${slide(2, 'Segundo slide da apresentação')}${slide(3, 'Terceiro slide da apresentação')}</office:presentation></office:body></office:document-content>`),
}));
