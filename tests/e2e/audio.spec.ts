import { test, expect } from './privacidade';
import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';

const F = (n: string) => `tests/fixtures/audio/${n}`;

test.use({ launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--auto-select-desktop-capture-source=Entire screen'] } });

/** Clica no link de baixar, devolve o nome e os bytes do arquivo. */
async function baixar(page: Page, nome: RegExp) {
  const link = page.getByRole('link', { name: nome });
  await expect(link).toBeVisible({ timeout: 60_000 });
  const [d] = await Promise.all([page.waitForEvent('download'), link.click()]);
  const bytes = Buffer.concat(await (await d.createReadStream()).toArray());
  return { nome: d.suggestedFilename(), bytes };
}

/** Abre o arquivo no próprio navegador e diz quantos segundos ele tem (prova que dá para tocar). */
const duracao = (page: Page, bytes: Buffer) =>
  page.evaluate(async (b) => (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(new Uint8Array(b).buffer)).duration, [...bytes]);

const ehMp3 = (b: Buffer) => b.subarray(0, 3).toString() === 'ID3' || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);

async function generico(page: Page, id: string, arquivos: string[]) {
  await page.goto(`/${id}/`);
  await page.locator('#entrada').setInputFiles(arquivos.map(F));
  await page.getByRole('button', { name: 'Começar' }).click();
}

test('áudio do WhatsApp (.opus) vira MP3 de 3 segundos', async ({ page }) => {
  test.setTimeout(60_000); // codificar MP3 no celular emulado com a máquina carregada passa perto de 30 s
  await generico(page, 'audio-whatsapp-mp3', ['zap.opus']);
  const { nome, bytes } = await baixar(page, /Baixar audio_whatsapp\.mp3/);
  expect(nome).toBe('audio_whatsapp.mp3');
  expect(ehMp3(bytes)).toBe(true);
  expect(await duracao(page, bytes)).toBeCloseTo(3, 0);
});

test('áudio do WhatsApp: vários arquivos saem numerados', async ({ page }) => {
  test.setTimeout(60_000);
  await generico(page, 'audio-whatsapp-mp3', ['zap.opus', 'tom2.wav']);
  await expect(page.getByRole('link', { name: /Baixar audio_whatsapp_1\.mp3/ })).toBeVisible({ timeout: 60_000 });
  await expect(page.getByRole('link', { name: /Baixar audio_whatsapp_2\.mp3/ })).toBeVisible();
});

test('converter áudio: MP3 para WAV', async ({ page }) => {
  await page.goto('/converter-audio/');
  await page.locator('#entrada').setInputFiles(F('tom.mp3'));
  await page.getByLabel('Converter para').selectOption('wav');
  await page.getByRole('button', { name: 'Começar' }).click();
  const { nome, bytes } = await baixar(page, /Baixar tom\.wav/);
  expect(nome).toBe('tom.wav');
  expect(bytes.subarray(0, 4).toString()).toBe('RIFF');
  expect(await duracao(page, bytes)).toBeCloseTo(3, 0);
});

test('converter áudio: WAV para OGG (ou mensagem clara se o navegador não cria)', async ({ page }) => {
  await page.goto('/converter-audio/');
  await page.locator('#entrada').setInputFiles(F('tom2.wav'));
  await page.getByLabel('Converter para').selectOption('ogg');
  await page.getByRole('button', { name: 'Começar' }).click();
  const link = page.getByRole('link', { name: /Baixar tom2\.ogg/ });
  const erro = page.getByRole('alert').filter({ hasText: 'Este navegador não consegue' });
  await expect(link.or(erro)).toBeVisible({ timeout: 60_000 });
  if (await link.isVisible()) expect((await baixar(page, /Baixar tom2\.ogg/)).bytes.subarray(0, 4).toString()).toBe('OggS');
});

test('cortar áudio: de 0:01 a 0:02 dá 1 segundo; fim errado dá aviso', async ({ page }) => {
  await page.goto('/cortar-audio/');
  await page.locator('#entrada').setInputFiles(F('tom.mp3'));
  await expect(page.locator('audio[data-player]')).toBeVisible();
  await page.getByLabel('Início (minutos:segundos)').fill('0:01');
  await page.getByLabel('Fim (minutos:segundos)').fill('0:01');
  await page.getByRole('button', { name: 'Cortar', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'O fim precisa ser depois do início' })).toBeVisible();
  await page.getByLabel('Fim (minutos:segundos)').fill('0:02');
  await page.getByRole('button', { name: 'Cortar', exact: true }).click();
  const { nome, bytes } = await baixar(page, /Baixar audio_cortado\.mp3/);
  expect(nome).toBe('audio_cortado.mp3');
  expect(ehMp3(bytes)).toBe(true);
  expect(await duracao(page, bytes)).toBeCloseTo(1, 0);
});

test('áudio solto na tela inicial chega no cortar áudio', async ({ page }) => {
  await page.goto('/');
  await page.locator('#solte-arquivo').setInputFiles(F('tom.mp3'));
  await page.locator('#solte-lista a[href="/cortar-audio/"]').click();
  await expect(page.locator('audio[data-player]')).toBeVisible();
  await expect(page.locator('[data-nome]')).toHaveText('tom.mp3');
});

test('juntar áudios: 3 s + 2 s = 5 s', async ({ page }) => {
  await generico(page, 'juntar-audios', ['tom.mp3', 'tom2.wav']);
  const { bytes } = await baixar(page, /Baixar audios_juntos\.mp3/);
  expect(ehMp3(bytes)).toBe(true);
  expect(await duracao(page, bytes)).toBeCloseTo(5, 0);
});

test('toque: trecho de 3 s vira toque.mp3; mais de 30 s é recusado', async ({ page }) => {
  await page.goto('/toque-celular/');
  await page.locator('#entrada').setInputFiles(F('longo.mp3'));
  await expect(page.locator('audio[data-player]')).toBeVisible();
  await page.getByLabel('Início (minutos:segundos)').fill('0:00');
  await page.getByLabel('Fim (minutos:segundos)').fill('0:34');
  await page.getByRole('button', { name: 'Fazer o toque' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'passa de 30 segundos' })).toBeVisible();
  await page.getByLabel('Fim (minutos:segundos)').fill('0:03');
  await page.getByRole('button', { name: 'Fazer o toque' }).click();
  const { nome, bytes } = await baixar(page, /Baixar toque\.mp3/);
  expect(nome).toBe('toque.mp3');
  expect(await duracao(page, bytes)).toBeCloseTo(3, 0);
});

test('volume: 300% deixa o som mais alto e sem estourar', async ({ page }) => {
  await page.goto('/volume-audio/');
  await page.locator('#entrada').setInputFiles(F('tom2.wav'));
  await page.getByLabel('Volume (em %)').fill('300');
  await page.getByRole('button', { name: 'Começar' }).click();
  const { bytes } = await baixar(page, /Baixar audio_volume\.mp3/);
  const pico = (b: Buffer) => page.evaluate(async (a) => {
    const d = (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(new Uint8Array(a).buffer)).getChannelData(0);
    return d.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  }, [...b]);
  const depois = await pico(bytes);
  expect(depois).toBeGreaterThan(0.3); // o original tem pico de 0,125
  expect(depois).toBeLessThanOrEqual(1.05);
});

test('limpar ruído: gera MP3 com a mesma duração e menos ruído', async ({ page }) => {
  await generico(page, 'limpar-ruido', ['ruido.wav']);
  const { bytes } = await baixar(page, /Baixar audio_limpo\.mp3/);
  expect(ehMp3(bytes)).toBe(true);
  expect(await duracao(page, bytes)).toBeCloseTo(2, 0);
  const rms = (b: Buffer) => page.evaluate(async (a) => {
    const d = (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(new Uint8Array(a).buffer)).getChannelData(0);
    let e = 0; for (const x of d) e += x * x; return Math.sqrt(e / d.length);
  }, [...b]);
  const antes = await rms(readFileSync(F('ruido.wav')));
  expect(await rms(bytes)).toBeLessThan(antes * 0.9);
});

test('gravador de voz: grava, para, ouve e baixa', async ({ page }) => {
  await page.goto('/gravador-voz/');
  await expect(page.getByText('o navegador vai perguntar')).toBeVisible();
  await page.getByRole('button', { name: 'Começar a gravar' }).click();
  await expect(page.locator('[aria-live]').filter({ hasText: /Gravando/ })).toBeVisible();
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Parar' }).click();
  await expect(page.locator('audio[data-ouvir]')).toBeVisible();
  await expect(page.locator('[data-baixar]')).toBeFocused();
  const { nome, bytes } = await baixar(page, /Baixar gravacao\./);
  expect(nome).toBe('gravacao.mp3');
  expect(bytes.length).toBeGreaterThan(1000);
  // Duração de verdade (≈2,5 s) e dá para avançar: era o defeito do WebM sem duração.
  const dur = await page.locator('audio[data-ouvir]').evaluate(async (a: HTMLAudioElement) => {
    await new Promise((r) => (a.readyState >= 1 ? r(0) : a.addEventListener('loadedmetadata', () => r(0), { once: true })));
    return { d: a.duration, seekable: a.seekable.length > 0 && a.seekable.end(0) > 1 };
  });
  expect(dur.d).toBeGreaterThan(1.5);
  expect(dur.d).toBeLessThan(10);
  expect(dur.seekable).toBe(true);
});

test('gravador de voz: sem o leitor de áudio novo (iPhone antigo) ainda sai MP3 com duração', async ({ page }) => {
  await page.addInitScript(() => { delete (window as unknown as { AudioDecoder?: unknown }).AudioDecoder; });
  await page.goto('/gravador-voz/');
  await page.getByRole('button', { name: 'Começar a gravar' }).click();
  await expect(page.locator('[aria-live]').filter({ hasText: /Gravando/ })).toBeVisible();
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Parar' }).click();
  const { nome } = await baixar(page, /Baixar gravacao\./);
  expect(nome).toBe('gravacao.mp3');
  const d = await page.locator('audio[data-ouvir]').evaluate(async (a: HTMLAudioElement) => {
    await new Promise((r) => (a.readyState >= 1 ? r(0) : a.addEventListener('loadedmetadata', () => r(0), { once: true })));
    return a.duration;
  });
  expect(d).toBeGreaterThan(1.5);
  expect(d).toBeLessThan(10);
});

test('gravar tela: grava a tela falsa e baixa um vídeo', async ({ page }) => {
  await page.goto('/gravar-tela/');
  await page.getByRole('button', { name: 'Começar' }).click();
  await expect(page.locator('[aria-live]').filter({ hasText: /Gravando/ })).toBeVisible({ timeout: 15_000 });
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: 'Parar de gravar' }).click();
  const { nome, bytes } = await baixar(page, /Baixar tela\./);
  expect(nome).toMatch(/^tela\.(webm|mp4)$/);
  expect(bytes.length).toBeGreaterThan(1000);
});
