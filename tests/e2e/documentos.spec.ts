import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { unzipSync, strFromU8 } from 'fflate';
import * as XLSX from 'xlsx';
import { PDFDocument } from 'pdf-lib';
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';
import type { Page, Locator } from '@playwright/test';
import { test, expect } from './privacidade';
import { crc16 } from '../../src/lib/pix';

const fx = (n: string) => `tests/fixtures/documentos/${n}`;
const wasm = readFileSync('node_modules/zxing-wasm/dist/reader/zxing_reader.wasm');
prepareZXingModule({ overrides: { wasmBinary: wasm.buffer.slice(wasm.byteOffset, wasm.byteOffset + wasm.byteLength) as ArrayBuffer } });

/** Clica no link de baixar e devolve os bytes do arquivo. */
async function baixar(page: Page, link: Locator): Promise<Buffer> {
  const [d] = await Promise.all([page.waitForEvent('download'), link.click()]);
  return readFileSync((await d.path())!);
}
/** Lê o QR code de um PNG com o zxing (independente do código do site). */
async function lerQr(png: Buffer): Promise<string> {
  const img = PNG.sync.read(png);
  const [r] = await readBarcodes({ data: new Uint8ClampedArray(img.data), width: img.width, height: img.height, colorSpace: 'srgb' } as ImageData, { formats: ['QRCode'] });
  return r?.text ?? '';
}
/** Texto do PDF (pdf.js em Node), sem espaços, para não depender de onde a linha quebra. */
async function textoPdf(pdf: Buffer): Promise<string> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf), isEvalSupported: false }).promise;
  let t = '';
  for (let n = 1; n <= doc.numPages; n++) t += (await (await doc.getPage(n)).getTextContent()).items.map((i) => ('str' in i ? i.str : '')).join('');
  return t.replace(/\s/g, '');
}
const sem = (s: string) => s.replace(/\s/g, '');
const gerar = (page: Page) => page.getByRole('button', { name: 'Gerar' }).click();
const link = (page: Page, nome: string) => page.getByRole('link', { name: new RegExp(`Baixar ${nome.replace('.', '\\.')}`) });

test('qr-code: link vira QR que o leitor lê de volta; PNG e SVG', async ({ page }) => {
  await page.goto('/qr-code/');
  await page.getByLabel('Link, número do WhatsApp ou texto').fill('exemplo.com.br/oi');
  await gerar(page);
  expect(await lerQr(await baixar(page, link(page, 'qrcode.png')))).toBe('https://exemplo.com.br/oi');
  expect((await baixar(page, link(page, 'qrcode.svg'))).toString()).toContain('<svg');
});

test('qr-code: Wi-Fi com escape e WhatsApp', async ({ page }) => {
  await page.goto('/qr-code/');
  await page.getByLabel('O que o QR code vai abrir?').selectOption('wifi');
  await page.getByLabel('Nome da rede Wi-Fi').fill('Casa;do:Zé');
  await page.getByLabel('Senha do Wi-Fi').fill('abc,123');
  await gerar(page);
  expect(await lerQr(await baixar(page, link(page, 'qrcode.png')))).toBe('WIFI:T:WPA;S:Casa\\;do\\:Zé;P:abc\\,123;;');
  await page.getByLabel('O que o QR code vai abrir?').selectOption('whatsapp');
  await page.getByLabel('Link, número do WhatsApp ou texto').fill('(11) 91234-5678');
  await gerar(page);
  expect(await lerQr(await baixar(page, link(page, 'qrcode.png')))).toBe('https://wa.me/5511912345678');
});

test('qr-code: só aparecem os campos do tipo escolhido; com logo no centro ainda é lido', async ({ page }) => {
  await page.goto('/qr-code/');
  await expect(page.getByLabel('Nome da rede Wi-Fi')).toBeHidden();
  await page.getByLabel('O que o QR code vai abrir?').selectOption('wifi');
  await expect(page.getByLabel('Nome da rede Wi-Fi')).toBeVisible();
  await expect(page.getByLabel('Link, número do WhatsApp ou texto')).toBeHidden();
  await page.getByLabel('O que o QR code vai abrir?').selectOption('link');
  await page.getByLabel('Link, número do WhatsApp ou texto').fill('https://exemplo.com.br/com-logo');
  const logo = new PNG({ width: 64, height: 48 });
  for (let i = 0; i < logo.data.length; i += 4) logo.data.set([220, 30, 30, 255], i);
  await page.getByLabel('Logo no centro (opcional)').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG.sync.write(logo) });
  await gerar(page);
  const png = await baixar(page, link(page, 'qrcode.png'));
  expect(await lerQr(png)).toBe('https://exemplo.com.br/com-logo');
  const img = PNG.sync.read(png);
  const c = (img.height / 2 | 0) * img.width + (img.width / 2 | 0);
  expect([img.data[c * 4], img.data[c * 4 + 1]]).toEqual([220, 30]); // logo no centro
  expect((await baixar(page, link(page, 'qrcode.svg'))).toString()).toContain('<image');
});

test('qr-code: erro em português quando falta o texto', async ({ page }) => {
  await page.goto('/qr-code/');
  await gerar(page);
  await expect(page.getByRole('alert')).toHaveText('Digite o link.');
});

test('pix-qr-code: copia e cola com CRC certo e QR igual ao texto', async ({ page }) => {
  await page.goto('/pix-qr-code/');
  await expect(page.getByText('não confirma pagamento')).toBeVisible();
  await page.getByLabel('Chave Pix').fill('529.982.247-25');
  await page.getByLabel(/Nome de quem recebe/).fill('Maria José');
  await page.getByLabel(/Cidade de quem recebe/).fill('São Paulo');
  await page.getByLabel('Valor em reais (opcional)').fill('12.5');
  await gerar(page);
  const codigo = await page.getByLabel('Texto de pix_copia_e_cola.txt').inputValue();
  expect(codigo).toMatch(/^000201.*5204000053039865405(12\.50)5802BR5910Maria Jose6009Sao Paulo62070503\*\*\*6304[0-9A-F]{4}$/);
  expect(codigo).toContain('011152998224725');
  expect(crc16(codigo.slice(0, -4))).toBe(codigo.slice(-4));
  expect(await lerQr(await baixar(page, link(page, 'pix_qrcode.png')))).toBe(codigo);
});

test('pix-qr-code: chave inválida mostra erro claro', async ({ page }) => {
  await page.goto('/pix-qr-code/');
  await page.getByLabel('Chave Pix').fill('111.111.111-11');
  await page.getByLabel(/Nome de quem recebe/).fill('Maria');
  await page.getByLabel(/Cidade de quem recebe/).fill('Recife');
  await gerar(page);
  await expect(page.getByRole('alert')).toContainText('CPF não é válido');
});

test.describe('pix sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('Enter no campo da chave não manda a chave no endereço', async ({ page }) => {
    const urls: string[] = [];
    page.on('request', (r) => urls.push(r.url()));
    await page.goto('/pix-qr-code/');
    await page.locator('#op-chave').fill('minha-chave@pix.com');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    expect(urls.filter((u) => u.includes('?'))).toEqual([]);
    expect(page.url()).not.toContain('?');
  });
});

test('ler-qr-code: foto do QR vira texto', async ({ page }) => {
  await page.goto('/ler-qr-code/');
  await page.locator('#entrada').setInputFiles(fx('qr-exemplo.png'));
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByLabel('Texto de texto_do_qrcode.txt')).toHaveValue('https://exemplo.com.br/cardapio', { timeout: 30_000 });
});

test('ler-qr-code: imagem sem QR dá mensagem clara', async ({ page }) => {
  await page.goto('/ler-qr-code/');
  // PNG de 1 pixel branco
  await page.locator('#entrada').setInputFiles({ name: 'branco.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==', 'base64') });
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('Não encontrei nenhum QR code', { timeout: 30_000 });
});

test('codigo-de-barras: EAN-13 completa o dígito e gera PNG e SVG; erro se o dígito estiver errado', async ({ page }) => {
  await page.goto('/codigo-de-barras/');
  await page.getByLabel('Tipo de código').selectOption('EAN13');
  await page.getByLabel('Número ou texto').fill('789123456789');
  await gerar(page);
  const png = PNG.sync.read(await baixar(page, link(page, 'codigo_de_barras.png')));
  expect(png.width).toBeGreaterThan(100);
  const [r] = await readBarcodes({ data: new Uint8ClampedArray(png.data), width: png.width, height: png.height, colorSpace: 'srgb' } as ImageData, { formats: ['EAN-13'] });
  expect(r?.text).toBe('7891234567895');
  expect((await baixar(page, link(page, 'codigo_de_barras.svg'))).toString()).toContain('<svg');
  await page.getByLabel('Número ou texto').fill('7891234567890');
  await gerar(page);
  await expect(page.getByRole('alert')).toContainText('deveria ser 5');
});

test('criar-zip: junta arquivos e o ZIP abre', async ({ page }) => {
  await page.goto('/criar-zip/');
  await page.locator('#entrada').setInputFiles([fx('a.txt'), fx('b.txt')]);
  await page.getByRole('button', { name: 'Começar' }).click();
  const z = unzipSync(new Uint8Array(await baixar(page, link(page, 'arquivos.zip'))));
  expect(Object.keys(z).sort()).toEqual(['a.txt', 'b.txt']);
  expect(strFromU8(z['a.txt'])).toBe('Olá, arquivo A\n');
});

test('abrir-zip: um link por arquivo, com pasta no nome; ZIP com senha avisa', async ({ page }) => {
  await page.goto('/abrir-zip/');
  await page.locator('#entrada').setInputFiles(fx('exemplo.zip'));
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(link(page, 'a.txt')).toBeVisible();
  await expect(link(page, 'pasta/b.txt')).toBeVisible();
  await page.getByRole('button', { name: 'Fazer outro' }).click();
  await page.locator('#entrada').setInputFiles(fx('com-senha.zip'));
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toContainText('tem senha');
});

test('excel-csv: XLSX com 2 abas vira 2 CSV (BOM, ";") e CSV vira XLSX sem perder o zero', async ({ page }) => {
  await page.goto('/excel-csv/');
  await page.locator('#entrada').setInputFiles(fx('planilha.xlsx'));
  await page.getByRole('button', { name: 'Começar' }).click();
  const pessoas = await baixar(page, link(page, 'planilha_Pessoas.csv'));
  expect([...pessoas.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  expect(pessoas.toString('utf8').slice(1)).toBe('nome;idade\nJosé;30\nConceição;41');
  expect((await baixar(page, link(page, 'planilha_Cidades.csv'))).toString('utf8')).toContain('São Paulo');

  await page.getByRole('button', { name: 'Fazer outro' }).click();
  await page.locator('#entrada').setInputFiles(fx('dados.csv'));
  await page.getByRole('button', { name: 'Começar' }).click();
  const wb = XLSX.read(await baixar(page, link(page, 'dados.xlsx')), { type: 'buffer' });
  const linhas = XLSX.utils.sheet_to_json<Record<string, string>>(wb.Sheets[wb.SheetNames[0]], { raw: false });
  expect(linhas[0]).toEqual({ nome: 'José', cpf: '00123456789', cidade: 'São Paulo' });
});

test('recibo: PDF válido com o valor por extenso', async ({ page }) => {
  await page.goto('/recibo/');
  await page.getByLabel('Valor em reais').fill('1500.5');
  await page.getByLabel('Nome de quem pagou').fill('João da Silva');
  await page.getByLabel('Referente a').fill('aluguel de março');
  await page.getByLabel(/Nome de quem recebeu/).fill('Maria Souza');
  await gerar(page);
  const bytes = await baixar(page, link(page, 'recibo.pdf'));
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  const txt = await textoPdf(bytes);
  expect(txt).toContain(sem('mil e quinhentos reais e cinquenta centavos'));
  expect(txt).toContain(sem('João da Silva'));
  expect(txt).toContain(sem('Maria Souza'));
});

test('recibo: pede o valor e o nome', async ({ page }) => {
  await page.goto('/recibo/');
  await page.getByLabel('Valor em reais').fill('10');
  await page.getByLabel('Nome de quem pagou').fill('Ana');
  await page.getByLabel('Referente a').fill('serviço');
  await page.getByLabel(/Nome de quem recebeu/).fill('Bia');
  await page.getByLabel('Valor em reais').fill('0');
  await gerar(page);
  // campo com min=0.01: o próprio navegador recusa; nenhum arquivo aparece
  await expect(page.getByRole('link', { name: /Baixar recibo\.pdf/ })).toHaveCount(0);
});

test('curriculo: preenche, gera PDF, guarda rascunho só no aparelho e apaga', async ({ page }) => {
  await page.goto('/curriculo/');
  await page.getByLabel('Nome completo').fill('Maria José da Silva');
  await page.getByLabel('Modelo').selectOption('moderno');
  await page.getByRole('button', { name: 'Adicionar experiência' }).click();
  await page.getByLabel('Empresa').first().fill('Padaria Pão Quente');
  await page.getByLabel('Empresa').nth(1).fill('Loja do Bairro');
  await page.getByRole('button', { name: 'Subir Experiência 2' }).click();
  await expect(page.getByLabel('Empresa').first()).toHaveValue('Loja do Bairro');
  await page.getByRole('button', { name: /Gerar currículo/ }).click();
  const bytes = await baixar(page, page.getByRole('link', { name: /Baixar curriculo\.pdf/ }));
  expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  const txt = await textoPdf(bytes);
  expect(txt).toContain(sem('Maria José da Silva'));
  expect(txt).toContain(sem('Loja do Bairro'));

  await page.reload();
  await expect(page.getByLabel('Nome completo')).toHaveValue('Maria José da Silva');
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Apagar meus dados' }).click();
  await expect(page.getByLabel('Nome completo')).toHaveValue('');
  await page.reload();
  await expect(page.getByLabel('Nome completo')).toHaveValue('');
});

test('curriculo: sem nome mostra erro claro', async ({ page }) => {
  await page.goto('/curriculo/');
  await page.getByRole('button', { name: /Gerar currículo/ }).click();
  await expect(page.getByRole('alert')).toContainText('Digite seu nome');
});

test.describe('abrir-rar', () => {
  const abrir = async (page: Page, arquivo: string) => {
    await page.goto('/abrir-rar/');
    await page.locator('#entrada').setInputFiles(fx(arquivo));
    await page.getByRole('button', { name: 'Começar' }).click();
  };

  test('RAR5: arquivos idênticos, pasta no nome e ZIP com tudo', async ({ page }) => {
    await abrir(page, 'exemplo.rar');
    expect((await baixar(page, link(page, 'a.txt'))).toString('utf8')).toBe('Olá A\n');
    expect((await baixar(page, link(page, 'pasta/b.txt'))).toString('utf8')).toBe('Olá B\n');
    const z = unzipSync(await baixar(page, link(page, 'exemplo-tudo.zip')));
    expect(strFromU8(z['pasta/b.txt'])).toBe('Olá B\n');
  });

  test('7z e TAR.GZ: bytes iguais aos originais', async ({ page }) => {
    await abrir(page, 'exemplo.7z');
    expect(await baixar(page, link(page, 'a.txt'))).toEqual(readFileSync(fx('a.txt')));
    expect(await baixar(page, link(page, 'pasta/b.txt'))).toEqual(readFileSync(fx('b.txt')));
    await page.getByRole('button', { name: 'Fazer outro' }).click();
    await page.locator('#entrada').setInputFiles(fx('exemplo.tar.gz'));
    await page.getByRole('button', { name: 'Começar' }).click();
    expect(await baixar(page, link(page, 'b.txt'))).toEqual(readFileSync(fx('b.txt')));
  });

  test('7z com senha: avisa com clareza, sem travar', async ({ page }) => {
    await abrir(page, 'com-senha.7z');
    await expect(page.getByRole('alert')).toContainText('tem senha');
  });

  test('arquivo em partes dá aviso claro', async ({ page }) => {
    await page.goto('/abrir-rar/');
    await page.locator('#entrada').setInputFiles({ name: 'foto.part2.rar', mimeType: 'application/octet-stream', buffer: Buffer.from('x') });
    await page.getByRole('button', { name: 'Começar' }).click();
    await expect(page.getByRole('alert')).toContainText('partes');
  });
});
