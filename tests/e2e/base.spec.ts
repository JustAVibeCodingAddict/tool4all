import { test, expect } from './privacidade';
import { tools } from '../../src/data/tools';

test('início: busca acha ferramenta pelo jeito popular de escrever', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('O que você precisa');
  await page.getByLabel('O que você precisa fazer?').fill('áudio do zap');
  const first = page.locator('#busca-lista li').first();
  await expect(first).toContainText('Áudio do WhatsApp para MP3');
  await expect(page.locator('#busca-status')).toContainText('encontrada');
  await page.getByLabel('O que você precisa fazer?').fill('xyzwq');
  await expect(page.locator('#busca-nada')).toBeVisible();
});

test('início: solte um arquivo mostra o que dá para fazer', async ({ page }) => {
  await page.goto('/');
  await page.locator('#solte-arquivo').setInputFiles('tests/fixtures/so-extensao.pdf');
  await expect(page.locator('#solte-titulo-res')).toContainText('so-extensao.pdf');
  await expect(page.locator('#solte-lista')).toContainText('Juntar PDFs');
  await expect(page.locator('#solte-lista')).toContainText('Diminuir PDF');
  await expect(page.locator('#solte-lista')).not.toContainText('Converter foto');
});

test('início: as 11 categorias e as mais usadas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.cats li')).toHaveCount(11);
  await expect(page.locator('section:has(#mais-titulo) .card')).toHaveCount(8);
  await page.locator('.cats a[href="/categoria/audio/"]').click();
  await expect(page).toHaveURL(/\/categoria\/audio\/$/);
  await expect(page.locator('.card')).toHaveCount(11);
});

test('ferramenta ainda não pronta mostra "em breve"', async ({ page }) => {
  await page.goto('/diminuir-pdf/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Diminuir PDF');
  await expect(page.getByRole('heading', { name: 'Em breve' })).toBeVisible();
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
});

test('página-modelo: escolher, ajustar, baixar (com ferramenta de exemplo no worker)', async ({ page }) => {
  await page.goto('/teste-modelo/');
  await page.locator('#entrada').setInputFiles('tests/fixtures/exemplo.txt');
  await expect(page.locator('.arquivos')).toContainText('exemplo.txt');
  await page.getByLabel('Letras').selectOption('maiusculas');
  await page.getByRole('button', { name: 'Começar' }).click();
  const link = page.getByRole('link', { name: /Baixar exemplo_convertido\.txt/ });
  await expect(link).toBeVisible();
  await expect(page.getByText('Pronto! Seu arquivo está pronto para baixar.')).toBeFocused();
  await expect(page.getByLabel('Texto de exemplo_convertido.txt')).toHaveValue('OLÁ MUNDO\n');
  const download = await Promise.all([page.waitForEvent('download'), link.click()]).then(([d]) => d);
  const text = await (await download.createReadStream()).toArray();
  expect(Buffer.concat(text).toString()).toBe('OLÁ MUNDO\n');
});

test('página-modelo: avisa quando falta escolher o arquivo', async ({ page }) => {
  await page.goto('/teste-modelo/');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Escolha um arquivo primeiro (passo 1).');
});

test('isolamento (COOP/COEP) ligado só onde precisa', async ({ page }) => {
  await page.goto('/teste-isolamento/');
  await expect(page.locator('#iso')).toHaveText('sim');
  await page.goto('/');
  expect(await page.evaluate(() => self.crossOriginIsolated)).toBe(false);
});

test('privacidade, 404 e botão de letra maior', async ({ page }) => {
  await page.goto('/privacidade/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacidade');
  const res = await page.goto('/nao-existe/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Não achei esta página');
  const aplus = page.getByRole('button', { name: 'Letra maior' });
  await aplus.click();
  await expect(aplus).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.locator('html')).toHaveClass(/grande/);
});

test('sem rolagem para o lado e sem erro no console', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  const prontas = tools.filter((t) => t.ready).map((t) => `/${t.id}/`);
  for (const url of ['/', '/diminuir-pdf/', '/categoria/fotos/', '/privacidade/', '/teste-modelo/', ...prontas]) {
    await page.goto(url);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, url).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test('avisos escondidos ficam escondidos', async ({ page }) => {
  await page.goto('/teste-modelo/');
  await expect(page.locator('[data-aparelho]')).toBeHidden();
  await expect(page.locator('[data-progresso]')).toBeHidden();
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('Enter num campo não leva o texto digitado no endereço', async ({ page }) => {
    const urls: string[] = [];
    page.on('request', (r) => urls.push(r.url()));
    for (const [url, campo] of [['/', '#busca'], ['/teste-modelo/', '#op-caixa']] as const) {
      await page.goto(url);
      await page.locator(campo).focus();
      if (campo === '#busca') await page.locator(campo).fill('minha chave pix 123');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
    }
    expect(urls.filter((u) => u.includes('?'))).toEqual([]);
  });
});

test('mapa do site lista as ferramentas e não as páginas de teste', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('/juntar-pdf/</loc>');
  expect(xml).toContain('/categoria/fotos/</loc>');
  expect(xml).not.toContain('teste-');
});

test('página-modelo: campo condicional só aparece (e só é exigido) na escolha certa', async ({ page }) => {
  await page.goto('/teste-modelo/');
  await expect(page.getByLabel('Texto extra')).toBeHidden();
  await expect(page.getByLabel('Anexo (opcional)')).toBeVisible();
  await page.locator('#entrada').setInputFiles('tests/fixtures/exemplo.txt');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.getByText('Pronto! Seu arquivo está pronto para baixar.')).toBeVisible();
  await page.getByLabel('Modo').selectOption('avancado');
  await expect(page.getByLabel('Texto extra')).toBeVisible();
});

test('arquivo solto na página inicial chega na ferramenta escolhida', async ({ page }) => {
  await page.goto('/');
  await page.locator('#solte-arquivo').setInputFiles('tests/fixtures/exemplo.txt');
  await page.locator('#solte-lista a[href="/criar-zip/"]').click();
  await expect(page).toHaveURL(/\/criar-zip\/$/);
  await expect(page.locator('.arquivos')).toContainText('exemplo.txt');
  // e é apagado depois de usado: abrir de novo vem vazio
  await page.reload();
  await expect(page.locator('.arquivos li')).toHaveCount(0);
});
