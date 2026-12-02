// Gera os arquivos de exemplo desta pasta: node tests/fixtures/documentos/gerar.mjs
import { writeFileSync } from 'node:fs';
import QRCode from 'qrcode';
import * as XLSX from 'xlsx';
import { zipSync, strToU8 } from 'fflate';

const d = new URL('.', import.meta.url).pathname;
await QRCode.toFile(d + 'qr-exemplo.png', 'https://exemplo.com.br/cardapio', { width: 400, margin: 4 });

writeFileSync(d + 'a.txt', 'Olá, arquivo A\n');
writeFileSync(d + 'b.txt', 'Olá, arquivo B\n');
writeFileSync(d + 'dados.csv', 'nome;cpf;cidade\nJosé;00123456789;São Paulo\nMaria;00987654321;Maceió\n');

const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['nome', 'idade'], ['José', 30], ['Conceição', 41]]), 'Pessoas');
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['cidade'], ['São Paulo']]), 'Cidades');
writeFileSync(d + 'planilha.xlsx', XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));

const zip = zipSync({ 'a.txt': strToU8('Olá A\n'), 'pasta/b.txt': strToU8('Olá B\n') });
writeFileSync(d + 'exemplo.zip', zip);

// ZIP "com senha": só liga o bit de criptografia nos cabeçalhos (basta para o teste de aviso).
const enc = Uint8Array.from(zip);
const v = new DataView(enc.buffer);
for (let i = 0; i < enc.length - 4; i++) {
  const sig = v.getUint32(i, true);
  if (sig === 0x04034b50) v.setUint16(i + 6, v.getUint16(i + 6, true) | 1, true);
  if (sig === 0x02014b50) v.setUint16(i + 8, v.getUint16(i + 8, true) | 1, true);
}
writeFileSync(d + 'com-senha.zip', enc);
