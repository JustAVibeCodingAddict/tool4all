import { test, expect } from './privacidade';
import type { Page } from '@playwright/test';

const F = (n: string) => `tests/fixtures/fotos/${n}`;
type Saida = { name: string; buf: Buffer };

// Medidas lidas do próprio arquivo (sem depender do navegador).
function medidas(b: Buffer): { tipo: string; w: number; h: number } {
  if (b.subarray(1, 4).toString() === 'PNG') return { tipo: 'png', w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length;) {
      const m = b[i + 1], len = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xc3) return { tipo: 'jpg', w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) };
      i += 2 + len;
    }
  }
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' && b.subarray(12, 16).toString() === 'VP8 ')
    return { tipo: 'webp', w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  throw new Error('formato desconhecido');
}

async function ler(page: Page, link: ReturnType<Page['locator']>): Promise<Saida> {
  const href = await link.getAttribute('href');
  const name = (await link.getAttribute('download'))!;
  const b64 = await page.evaluate(async (u) => {
    const bytes = new Uint8Array(await (await fetch(u!)).arrayBuffer());
    let s = ''; for (const x of bytes) s += String.fromCharCode(x);
    return btoa(s);
  }, href);
  return { name, buf: Buffer.from(b64, 'base64') };
}

async function ajustar(page: Page, ajustes: Record<string, string>) {
  for (const [n, v] of Object.entries(ajustes)) {
    const el = page.locator(`[name=${n}]`);
    if ((await el.evaluate((e) => e.tagName)) === 'SELECT') await el.selectOption(v);
    else if ((await el.getAttribute('type')) === 'checkbox') await (v === 'sim' ? el.check() : el.uncheck());
    else await el.fill(v);
  }
}

/** Página-modelo: escolhe arquivos, ajusta, aperta o botão e devolve o que foi gerado. */
async function rodar(page: Page, id: string, arquivos: string[], ajustes: Record<string, string> = {}, espera = 60_000) {
  await page.goto(`/${id}/`);
  await page.locator('#entrada').setInputFiles(arquivos);
  await ajustar(page, ajustes);
  await page.locator('[data-iniciar]').click();
  await expect(page.locator('[data-pronto]')).toBeVisible({ timeout: espera });
  const links = page.locator('[data-saidas] a');
  return Promise.all((await links.all()).map((l) => ler(page, l)));
}

/** Cor (r,g,b) de pontos da imagem baixada, lida pelo navegador. */
const cores = (page: Page, buf: Buffer, pontos: [number, number][]) =>
  page.evaluate(async ({ b64, pontos }) => {
    const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob()).catch(async () =>
      createImageBitmap(await (await fetch(`data:image/jpeg;base64,${b64}`)).blob()));
    const ctx = new OffscreenCanvas(bmp.width, bmp.height).getContext('2d')!;
    ctx.drawImage(bmp, 0, 0);
    return pontos.map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)]);
  }, { b64: buf.toString('base64'), pontos });

test('fixture com GPS realmente tem EXIF (sanidade do teste)', async () => {
  const fs = await import('node:fs');
  expect(fs.readFileSync(F('com-gps.jpg')).includes('Exif')).toBe(true);
});

test('converter-foto: WEBP para JPG, PNG transparente para JPG com fundo branco, JPG para PNG', async ({ page }) => {
  const [a] = await rodar(page, 'converter-foto', [F('foto.webp')]);
  expect(a.name).toBe('foto_convertida.jpg');
  expect(medidas(a.buf)).toEqual({ tipo: 'jpg', w: 400, h: 300 });

  const [b] = await rodar(page, 'converter-foto', [F('transparente.png')]);
  expect(medidas(b.buf).tipo).toBe('jpg');
  expect((await cores(page, b.buf, [[2, 2]]))[0].every((v) => v > 245)).toBe(true); // canto transparente virou branco

  const [c] = await rodar(page, 'converter-foto', [F('com-gps.jpg')], { formato: 'image/png' });
  expect(c.name).toBe('com-gps_convertida.png');
  expect(medidas(c.buf)).toEqual({ tipo: 'png', w: 750, h: 1000 }); // a orientação do celular foi aplicada
});

test('converter-foto: foto HEIC do iPhone vira JPG', async ({ page }) => {
  const [a] = await rodar(page, 'converter-foto', [F('foto.heic')]);
  expect(a.name).toBe('foto_convertida.jpg');
  expect(medidas(a.buf)).toEqual({ tipo: 'jpg', w: 400, h: 300 });
});

test('tirar-dados-foto: some o EXIF/GPS e a foto continua em pé', async ({ page }) => {
  const [a] = await rodar(page, 'tirar-dados-foto', [F('com-gps.jpg')]);
  expect(a.name).toBe('com-gps_sem_dados.jpg');
  expect(a.buf.includes('Exif')).toBe(false);
  expect(a.buf.includes('TesteCam')).toBe(false);
  expect(medidas(a.buf)).toEqual({ tipo: 'jpg', w: 750, h: 1000 });
});

test('girar-foto: 90° troca largura e altura; espelhar mantém', async ({ page }) => {
  const [a] = await rodar(page, 'girar-foto', [F('foto.webp')]);
  expect(a.name).toBe('foto_girada.jpg');
  expect(medidas(a.buf)).toMatchObject({ w: 300, h: 400 });
  const [b] = await rodar(page, 'girar-foto', [F('foto.webp')], { giro: '180', espelho: 'horizontal' });
  expect(medidas(b.buf)).toMatchObject({ w: 400, h: 300 });
});

test('marca-dagua-foto: o texto aparece e o tamanho não muda', async ({ page }) => {
  const base = (await rodar(page, 'tirar-dados-foto', [F('foto.webp')]))[0];
  const [a] = await rodar(page, 'marca-dagua-foto', [F('foto.webp')], { texto: 'MEU NOME', posicao: 'centro', tamanho: 'grande', opacidade: '100' });
  expect(a.name).toBe('foto_marca.jpg');
  expect(medidas(a.buf)).toMatchObject({ w: 400, h: 300 });
  const faixa: [number, number][] = Array.from({ length: 60 }, (_, i) => [100 + i * 3, 150]);
  const brancos = async (buf: Buffer) => (await cores(page, buf, faixa)).filter((c) => c.every((v) => v > 235)).length;
  expect(await brancos(a.buf)).toBeGreaterThan((await brancos(base.buf)) + 5);
});

test('marca-dagua-foto: sem texto mostra erro em português', async ({ page }) => {
  await page.goto('/marca-dagua-foto/');
  await page.locator('#entrada').setInputFiles(F('foto.webp'));
  await page.locator('[name=texto]').fill('   ');
  await page.locator('[data-iniciar]').click();
  await expect(page.locator('[data-erro]')).toContainText('Escreva o texto');
});

test('juntar-fotos: lado a lado, em cima e embaixo, e a ordem dos botões', async ({ page }) => {
  const [a] = await rodar(page, 'juntar-fotos', [F('foto.webp'), F('transparente.png')], { espaco: '10' });
  expect(a.name).toBe('fotos_juntas.jpg');
  expect(medidas(a.buf)).toMatchObject({ w: 200 + 10 + 200, h: 150 });
  const [b] = await rodar(page, 'juntar-fotos', [F('foto.webp'), F('transparente.png')], { direcao: 'vertical' });
  expect(medidas(b.buf)).toMatchObject({ w: 200, h: 300 });
  // Ordem: a foto de fundo transparente (canto branco) passa para a frente.
  await page.goto('/juntar-fotos/');
  await page.locator('#entrada').setInputFiles([F('foto.webp'), F('transparente.png')]);
  await page.getByRole('button', { name: 'Descer foto.webp' }).click();
  await page.locator('[data-iniciar]').click();
  await expect(page.locator('[data-pronto]')).toBeVisible();
  const c = await ler(page, page.locator('[data-saidas] a'));
  expect((await cores(page, c.buf, [[2, 2]]))[0].every((v) => v > 245)).toBe(true);
});

test('juntar-fotos: com uma foto só pede mais uma', async ({ page }) => {
  await page.goto('/juntar-fotos/');
  await page.locator('#entrada').setInputFiles(F('foto.webp'));
  await page.locator('[data-iniciar]').click();
  await expect(page.locator('[data-erro]')).toContainText('pelo menos 2 fotos');
});

test('diminuir-foto: 100 KB, 70 KB e valor livre ficam dentro do limite', async ({ page }) => {
  const [a] = await rodar(page, 'diminuir-foto', [F('com-gps.jpg')]);
  expect(a.name).toBe('foto_100kb.jpg');
  expect(a.buf.length).toBeLessThanOrEqual(100_000);
  expect(a.buf.length).toBeGreaterThan(40_000); // não encolheu além do necessário
  expect(medidas(a.buf).tipo).toBe('jpg');
  const [b] = await rodar(page, 'diminuir-foto', [F('com-gps.jpg')], { alvo: '70' });
  expect(b.name).toBe('foto_70kb.jpg');
  expect(b.buf.length).toBeLessThanOrEqual(70_000);
  const [c] = await rodar(page, 'diminuir-foto', [F('com-gps.jpg')], { alvo: 'outro', outro: '25' });
  expect(c.name).toBe('foto_25kb.jpg');
  expect(c.buf.length).toBeLessThanOrEqual(25_000);
  expect(medidas(c.buf).w).toBeLessThan(750); // 25 KB só cabe diminuindo as medidas
});

test('mudar-tamanho-foto: pixels, porcentagem e sem manter proporção', async ({ page }) => {
  const [a] = await rodar(page, 'mudar-tamanho-foto', [F('foto.webp')], { largura: '200' });
  expect(a.name).toBe('foto_200x150.jpg');
  expect(medidas(a.buf)).toMatchObject({ w: 200, h: 150 });
  const [b] = await rodar(page, 'mudar-tamanho-foto', [F('foto.webp')], { unidade: 'pct', largura: '50' });
  expect(medidas(b.buf)).toMatchObject({ w: 200, h: 150 });
  const [c] = await rodar(page, 'mudar-tamanho-foto', [F('foto.webp')], { manter: 'nao', largura: '100', altura: '100' });
  expect(medidas(c.buf)).toMatchObject({ w: 100, h: 100 });
});

test('cortar-foto: proporção 3x4 e campos numéricos', async ({ page }) => {
  await page.goto('/cortar-foto/');
  await page.locator('#entrada').setInputFiles(F('foto.webp'));
  await expect(page.locator('[data-editor]')).toBeVisible();
  await page.locator('[name=proporcao]').selectOption({ label: '3x4 (foto de documento)' });
  const w = Number(await page.locator('[name=largura]').inputValue()), h = Number(await page.locator('[name=altura]').inputValue());
  expect(Math.abs(w / h - 0.75)).toBeLessThan(0.02);
  await page.locator('[name=largura]').fill('150'); await page.keyboard.press('Tab');
  await expect(page.locator('[name=altura]')).toHaveValue('200');
  await page.locator('[name=x]').fill('10');
  await page.locator('[name=y]').fill('20');
  await page.locator('[data-iniciar]').click();
  await expect(page.locator('[data-pronto]')).toBeVisible();
  const a = await ler(page, page.locator('[data-baixar]'));
  expect(a.name).toBe('foto_cortada.jpg');
  expect(medidas(a.buf)).toMatchObject({ w: 150, h: 200 });
});

test('cortar-foto: área livre fora da foto é corrigida e dá para usar só o teclado', async ({ page }) => {
  await page.goto('/cortar-foto/');
  await page.locator('#entrada').setInputFiles(F('com-gps.jpg'));
  await expect(page.locator('[data-editor]')).toBeVisible();
  await expect(page.locator('[data-medidas]')).toHaveText('750×1000');
  await page.locator('[name=largura]').fill('9999'); await page.keyboard.press('Tab');
  await expect(page.locator('[name=largura]')).toHaveValue('750');
});

test('borrar-foto: a área escolhida muda e o resto fica igual', async ({ page }) => {
  await page.goto('/borrar-foto/');
  await page.locator('#entrada').setInputFiles(F('foto.webp'));
  await expect(page.locator('[data-editor]')).toBeVisible();
  await page.locator('[name=x]').fill('0');
  await page.locator('[name=y]').fill('0');
  await page.locator('[name=largura]').fill('200');
  await page.locator('[name=altura]').fill('150');
  await page.locator('[name=estilo]').selectOption('quadradinhos');
  await page.locator('[name=forca]').selectOption('forte');
  await page.locator('[data-iniciar]').click();
  await expect(page.locator('[data-pronto]')).toBeVisible();
  const a = await ler(page, page.locator('[data-baixar]'));
  expect(a.name).toBe('foto_borrada.jpg');
  expect(medidas(a.buf)).toMatchObject({ w: 400, h: 300 });
  // Com 4 quadradinhos, pontos vizinhos dentro do mesmo bloco ficam com a mesma cor.
  const [p, q] = await cores(page, a.buf, [[10, 10], [14, 14]]);
  expect(p).toEqual(q);
  // Fora da área, o gradiente continua (cor muda de ponto para ponto).
  const [r, s] = await cores(page, a.buf, [[300, 200], [380, 200]]);
  expect(r).not.toEqual(s);
});

test('borrar-foto: "Borrar outra parte" reaproveita o resultado', async ({ page }) => {
  await page.goto('/borrar-foto/');
  await page.locator('#entrada').setInputFiles(F('foto.webp'));
  await page.locator('[data-iniciar]').click();
  await expect(page.locator('[data-pronto]')).toBeVisible();
  await page.locator('[data-outra]').click();
  await expect(page.locator('[data-pronto]')).toBeHidden();
  await expect(page.locator('[data-nome]')).toHaveText('foto_borrada.jpg');
});

test('páginas de foto: botão com 48 px e sem rolagem lateral no celular', async ({ page }) => {
  for (const id of ['converter-foto', 'cortar-foto', 'borrar-foto']) {
    await page.goto(`/${id}/`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
    const box = await page.locator('[data-iniciar]').boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(47);
  }
});

test('foto solta na tela inicial chega em cortar-foto e borrar-foto', async ({ page }) => {
  for (const id of ['cortar-foto', 'borrar-foto']) {
    await page.goto('/');
    await page.locator('#solte-arquivo').setInputFiles(F('foto.webp'));
    await page.locator(`#solte-lista a[href="/${id}/"]`).click();
    await expect(page.locator('[data-editor]')).toBeVisible();
    await expect(page.locator('[data-nome]')).toHaveText('foto.webp');
    await expect(page.locator('[data-medidas]')).toHaveText('400×300');
  }
});

// ---- Fase 2: foto 3x4 ----
test('foto-3x4: 3x4 de 354×472, fundo branco, folha 10x15 com 8 cópias e A4 em PDF com 30', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('/foto-3x4/');
  await page.locator('#entrada').setInputFiles(F('figura-fundo-liso.jpg'));
  await expect(page.locator('[data-editor]')).toBeVisible();
  // A área é sempre 3x4: mexer na largura muda a altura.
  await page.locator('[name=largura]').fill('300'); await page.keyboard.press('Tab');
  await expect(page.locator('[name=altura]')).toHaveValue('400');
  await page.locator('[name=x]').fill('90'); await page.locator('[name=y]').fill('80'); await page.keyboard.press('Tab');
  await page.locator('[data-mover=aproximar]').click();
  expect(Number(await page.locator('[name=largura]').inputValue())).toBeLessThan(300);
  await page.locator('[name=largura]').fill('300'); await page.locator('[name=x]').fill('90'); await page.locator('[name=y]').fill('80'); await page.keyboard.press('Tab');
  await page.locator('[data-iniciar]').click();
  await expect(page.locator('[data-pronto]')).toBeVisible({ timeout: 200_000 });
  const links = page.locator('[data-saidas] a');
  const [foto, f10, a4] = await Promise.all((await links.all()).map((l) => ler(page, l)));
  expect(foto.name).toBe('figura-fundo-liso_3x4.jpg');
  expect(medidas(foto.buf)).toEqual({ tipo: 'jpg', w: 354, h: 472 });
  expect(foto.buf.length).toBeLessThan(500_000);
  const cantos = await cores(page, foto.buf, [[3, 3], [350, 3], [177, 236]]);
  expect(cantos[0].every((v) => v > 245) && cantos[1].every((v) => v > 245)).toBe(true); // fundo branco
  expect(cantos[2].every((v) => v > 245)).toBe(false); // a pessoa continua lá
  expect(f10.name).toBe('figura-fundo-liso_folha_10x15_8_copias.jpg');
  expect(medidas(f10.buf)).toEqual({ tipo: 'jpg', w: 1772, h: 1181 });
  // 4 colunas x 2 linhas: o centro de cada foto não é branco e o meio do vão entre elas é branco.
  const px = 300 / 2.54, x0 = (15 - (4 * 3 + 3 * 0.4)) / 2, y0 = (10 - (2 * 4 + 0.4)) / 2;
  const centros: number[][] = [], vaos: number[][] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) centros.push([Math.round((x0 + i * 3.4 + 1.5) * px), Math.round((y0 + j * 4.4 + 2) * px)]);
  for (let i = 0; i < 3; i++) vaos.push([Math.round((x0 + i * 3.4 + 3.2) * px), Math.round((y0 + 2) * px)]);
  for (const c of await cores(page, f10.buf, centros)) expect(c.every((v) => v > 245)).toBe(false);
  for (const c of await cores(page, f10.buf, vaos)) expect(c.every((v) => v > 245)).toBe(true);
  expect(a4.name).toBe('figura-fundo-liso_folha_A4_30_copias.pdf');
  expect(a4.buf.subarray(0, 5).toString()).toBe('%PDF-');
  expect(a4.buf.length).toBeGreaterThan(50_000); // uma página com a folha dentro
});

// ---- Fase 2: remover fundo (modelo grande: tempo folgado) ----
test('remover-fundo: PNG transparente no canto, opaco no centro, mesma resolução; depois fundo branco em JPG', async ({ page }) => {
  test.setTimeout(240_000);
  const inicio = Date.now();
  const [a] = await rodar(page, 'remover-fundo', [F('figura-fundo-liso.jpg')], {}, 200_000);
  console.log(`remover-fundo (1ª vez, com download do motor): ${Math.round((Date.now() - inicio) / 1000)} s`);
  expect(a.name).toBe('figura-fundo-liso_sem_fundo.png');
  expect(medidas(a.buf)).toEqual({ tipo: 'png', w: 480, h: 640 });
  const alfa = await page.evaluate(async (b64) => {
    const bmp = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
    const c = new OffscreenCanvas(bmp.width, bmp.height), x = c.getContext('2d')!;
    x.drawImage(bmp, 0, 0);
    return [[5, 5], [475, 5], [240, 190], [240, 450]].map(([px, py]) => x.getImageData(px, py, 1, 1).data[3]);
  }, a.buf.toString('base64'));
  expect(alfa[0]).toBeLessThan(40); expect(alfa[1]).toBeLessThan(40);
  expect(alfa[2]).toBeGreaterThan(215); expect(alfa[3]).toBeGreaterThan(215);

  const t2 = Date.now();
  const [b] = await rodar(page, 'remover-fundo', [F('figura-fundo-liso.jpg')], { fundo: 'branco' }, 200_000);
  console.log(`remover-fundo (motor já guardado): ${Math.round((Date.now() - t2) / 1000)} s`);
  expect(b.name).toBe('figura-fundo-liso_fundo_branco.jpg');
  expect(medidas(b.buf)).toEqual({ tipo: 'jpg', w: 480, h: 640 });
  const [canto] = await cores(page, b.buf, [[5, 5]]);
  expect(canto.every((v) => v > 245)).toBe(true);
});
