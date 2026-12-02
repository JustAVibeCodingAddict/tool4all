import { test, expect } from './privacidade';
import type { Page } from '@playwright/test';
import { unzipSync, strFromU8 } from 'fflate';
import * as XLSX from 'xlsx';

const F = 'tests/fixtures/pdf-office/';

async function baixar(page: Page, nome: RegExp): Promise<Buffer> {
  const link = page.getByRole('link', { name: nome });
  await expect(link).toBeVisible({ timeout: 30_000 });
  const [d] = await Promise.all([page.waitForEvent('download'), link.click()]);
  return Buffer.concat(await (await d.createReadStream()).toArray());
}

test('pdf-para-word: título, parágrafos juntados, acentos e uma página por página', async ({ page }) => {
  await page.goto('/pdf-para-word/');
  await page.locator('#entrada').setInputFiles(F + 'texto.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  const docx = await baixar(page, /Baixar texto\.docx/);
  const xml = strFromU8(unzipSync(new Uint8Array(docx))['word/document.xml']);
  const paragrafos = xml.split('</w:p>').map((p) => [...p.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join(''));
  expect(paragrafos).toContain('Relatório de Ação');
  expect(paragrafos).toContain('Este é o primeiro parágrafo, com acentuação: coração, pão e açúcar. Ele continua na segunda linha do mesmo parágrafo.');
  expect(paragrafos).toContain('Segundo parágrafo, separado por mais espaço.');
  expect(xml).toContain('Heading1');
  expect(xml).toContain('<w:b'); // negrito do título
  expect(xml).toMatch(/pageBreakBefore[\s\S]*Texto da página dois/);
});

test('pdf-para-excel: colunas, números brasileiros viram número e CPF continua texto', async ({ page }) => {
  await page.goto('/pdf-para-excel/');
  await page.locator('#entrada').setInputFiles(F + 'tabela.pdf');
  await page.getByRole('button', { name: 'Começar' }).click();
  const wb = XLSX.read(await baixar(page, /Baixar tabela\.xlsx/), { type: 'buffer' });
  const ws = wb.Sheets[wb.SheetNames[0]];
  expect(XLSX.utils.sheet_to_json(ws, { header: 1 })).toEqual([
    ['Nome', 'Produto', 'Valor', 'CPF'],
    ['Ana Souza', 'Caneta', 1234.56, '012.345.678-90'],
    ['Bia Lima', 'Caderno', 9.5, '111.222.333-44'],
  ]);
  expect(ws['C2'].t).toBe('n');
  expect(ws['D2'].t).toBe('s');
});

for (const id of ['pdf-para-word', 'pdf-para-excel']) {
  test(`${id}: PDF sem texto aponta para o OCR`, async ({ page }) => {
    await page.goto(`/${id}/`);
    await page.locator('#entrada').setInputFiles(F + 'vazio.pdf');
    await page.getByRole('button', { name: 'Começar' }).click();
    await expect(page.getByRole('alert')).toContainText('Ler texto de escaneado (OCR)');
  });
}
