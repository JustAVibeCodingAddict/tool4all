import { test, expect } from './privacidade';
import type { Page } from '@playwright/test';

const F = 'tests/fixtures/office/';

async function converter(page: Page, arquivo: string, baixar: RegExp): Promise<Buffer> {
  await page.locator('#entrada').setInputFiles(F + arquivo);
  await page.getByRole('button', { name: 'Começar' }).click();
  const link = page.getByRole('link', { name: baixar });
  await expect(link).toBeVisible({ timeout: Number(process.env.LIMITE ?? 240_000) });
  const [d] = await Promise.all([page.waitForEvent('download'), link.click()]);
  return Buffer.concat(await (await d.createReadStream()).toArray());
}

async function lerPdf(pdf: Buffer) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(pdf), isEvalSupported: false }).promise;
  let texto = '';
  for (let n = 1; n <= doc.numPages; n++) texto += (await (await doc.getPage(n)).getTextContent()).items.map((i) => ('str' in i ? i.str : '')).join(' ');
  return { paginas: doc.numPages, texto };
}

// O motor tem 75 MB: só no computador, e as três ferramentas dividem a mesma página aberta para não baixar 3 vezes.
test.describe('office', () => {
  test.skip(({ isMobile }) => isMobile, 'motor de 75 MB: testado só no projeto computador (o celular emulado usa o mesmo código)');
  test.setTimeout(600_000);
  test.describe.configure({ mode: 'serial' }); // o motor usa várias threads: em paralelo na mesma máquina ele pode travar

  test('word-para-pdf: spike (tempos) e conversão de 5 páginas com tabela e imagem', async ({ page }) => {
    if (process.env.HC) await (await page.context().newCDPSession(page)).send('Emulation.setHardwareConcurrencyOverride', { hardwareConcurrency: Number(process.env.HC) });
    await page.goto('/word-para-pdf/');
    expect(await page.evaluate(() => crossOriginIsolated)).toBe(true);
    const t0 = Date.now();
    const pdf = await converter(page, 'relatorio.docx', /Baixar relatorio\.pdf/);
    const t1 = Date.now();
    const { paginas, texto } = await lerPdf(pdf);
    expect(paginas).toBeGreaterThanOrEqual(5);
    expect(paginas).toBeLessThanOrEqual(8);
    expect(texto).toContain('Capítulo 3 do relatório');
    expect(texto).toContain('Caderno');
    expect(texto).toContain('R$ 18,90');
    expect(texto).toContain('Ação, coração e pão');
    // 2ª conversão: o motor já está carregado.
    await page.getByRole('button', { name: 'Fazer outro' }).click();
    const t2 = Date.now();
    await converter(page, 'relatorio.docx', /Baixar relatorio\.pdf/);
    const t3 = Date.now();
    const mem = await page.evaluate(() => (performance as any).memory?.usedJSHeapSize ?? null);
    console.log(`SPIKE: 1ª vez ${((t1 - t0) / 1000).toFixed(1)} s, 2ª vez ${((t3 - t2) / 1000).toFixed(1)} s, heap JS ${mem ? Math.round(mem / 1048576) + ' MB' : 'n/d'}, ${paginas} páginas, PDF ${Math.round(pdf.length / 1024)} KB`);
  });

  test('excel-para-pdf: planilha vira PDF com o texto das células', async ({ page }) => {
    await page.goto('/excel-para-pdf/');
    const { texto, paginas } = await lerPdf(await converter(page, 'planilha.xlsx', /Baixar planilha\.pdf/));
    expect(paginas).toBeGreaterThanOrEqual(1);
    expect(texto).toContain('Produto 30');
    expect(texto).toContain('Preço');
  });

  test('powerpoint-para-pdf: cada slide vira uma página', async ({ page }) => {
    await page.goto('/powerpoint-para-pdf/');
    const { texto, paginas } = await lerPdf(await converter(page, 'apresentacao.odp', /Baixar apresentacao\.pdf/));
    expect(paginas).toBe(3);
    expect(texto).toContain('Segundo slide da apresentação');
  });
});
