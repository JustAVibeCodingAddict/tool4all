import { test, expect } from './privacidade';
import type { Page } from '@playwright/test';
import { Input, BlobSource, ALL_FORMATS } from 'mediabunny';

const F = (n: string) => `tests/fixtures/video/${n}`;
test.setTimeout(90_000);

/** Clica no link de baixar e devolve o nome e os bytes. */
async function baixar(page: Page, nome: RegExp) {
  const link = page.getByRole('link', { name: nome });
  await expect(link).toBeVisible({ timeout: 60_000 });
  const [d] = await Promise.all([page.waitForEvent('download'), link.click()]);
  return { nome: d.suggestedFilename(), bytes: Buffer.concat(await (await d.createReadStream()).toArray()) };
}

/** Lê o que há dentro do arquivo (duração, imagem, som) sem precisar tocar. */
async function ler(bytes: Buffer) {
  const input = new Input({ source: new BlobSource(new Blob([new Uint8Array(bytes)])), formats: ALL_FORMATS });
  const v = await input.getPrimaryVideoTrack();
  return {
    formato: (await input.getFormat()).name,
    dur: await input.computeDuration(),
    w: v?.displayWidth, h: v?.displayHeight, temVideo: !!v,
    temAudio: !!(await input.getPrimaryAudioTrack()),
  };
}

async function usar(page: Page, id: string, arquivo = 'clip.webm') {
  await page.goto(`/${id}/`);
  await page.locator('#entrada').setInputFiles(F(arquivo));
}
const comecar = (page: Page) => page.getByRole('button', { name: 'Começar' }).click();

test('diminuir vídeo: sai menor que o limite escolhido, com imagem e som', async ({ page }) => {
  await usar(page, 'diminuir-video');
  await page.getByLabel('Para onde vai o vídeo?').selectOption('outro');
  await page.getByLabel('Tamanho máximo (MB)').fill('0.2');
  await comecar(page);
  const { nome, bytes } = await baixar(page, /Baixar video_0\.2mb\.(mp4|webm)/);
  expect(nome).toMatch(/^video_0\.2mb\.(mp4|webm)$/);
  expect(bytes.length).toBeLessThanOrEqual(0.2 * 1048576);
  const i = await ler(bytes);
  expect(i.temVideo && i.temAudio).toBe(true);
  expect(i.dur).toBeCloseTo(4, 0);
});

test('diminuir vídeo: o botão WhatsApp existe e vídeo que já cabe é explicado', async ({ page }) => {
  await usar(page, 'diminuir-video');
  await expect(page.getByLabel('Para onde vai o vídeo?').locator('option', { hasText: 'WhatsApp (até 16 MB)' })).toHaveCount(1);
  await expect(page.getByLabel('Para onde vai o vídeo?').locator('option', { hasText: 'E-mail (até 25 MB)' })).toHaveCount(1);
  await comecar(page);
  await expect(page.getByRole('alert').filter({ hasText: 'Não precisa diminuir' })).toBeVisible({ timeout: 30_000 });
});

test('cortar vídeo: de 0:01 a 0:03 dá 2 segundos; fim errado dá aviso', async ({ page }) => {
  await page.goto('/cortar-video/');
  await page.locator('#entrada').setInputFiles(F('clip.webm'));
  await expect(page.locator('video[data-player]')).toBeVisible();
  await page.getByLabel('Início (minutos:segundos)').fill('0:01');
  await page.getByLabel('Fim (minutos:segundos)').fill('0:01');
  await page.getByRole('button', { name: 'Cortar', exact: true }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'O fim precisa ser depois do início' })).toBeVisible();
  await page.getByLabel('Fim (minutos:segundos)').fill('0:03');
  await page.getByRole('button', { name: 'Cortar', exact: true }).click();
  const { nome, bytes } = await baixar(page, /Baixar video_cortado\.webm/);
  expect(nome).toBe('video_cortado.webm');
  const i = await ler(bytes);
  expect(i.dur).toBeCloseTo(2, 0);
  expect(i.temAudio).toBe(true);
});

test('converter vídeo: WEBM vira MP4 que abre', async ({ page }) => {
  await usar(page, 'converter-video');
  await comecar(page);
  const { nome, bytes } = await baixar(page, /Baixar clip\.mp4/);
  expect(nome).toBe('clip.mp4');
  const i = await ler(bytes);
  expect(i.formato).toMatch(/mp4/i);
  expect(i.dur).toBeCloseTo(4, 0);
  expect(i.temVideo).toBe(true);
});

test('converter vídeo: arquivo que não é vídeo dá mensagem clara', async ({ page }) => {
  await usar(page, 'converter-video', 'quebrado.mov');
  await comecar(page);
  await expect(page.getByRole('alert').filter({ hasText: 'Não consegui abrir este vídeo' })).toBeVisible({ timeout: 30_000 });
});

test('tirar o áudio do vídeo: sai MP3 que toca; vídeo mudo é explicado', async ({ page }) => {
  await usar(page, 'tirar-audio-video');
  await comecar(page);
  const { nome, bytes } = await baixar(page, /Baixar audio_do_video\.mp3/);
  expect(nome).toBe('audio_do_video.mp3');
  const dur = await page.evaluate(async (b) => (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(new Uint8Array(b).buffer)).duration, [...bytes]);
  expect(dur).toBeCloseTo(4, 0);
  await usar(page, 'tirar-audio-video', 'mudo.webm');
  await comecar(page);
  await expect(page.getByRole('alert').filter({ hasText: 'não tem som' })).toBeVisible({ timeout: 30_000 });
});

test('tirar o som do vídeo: sem faixa de áudio, imagem igual', async ({ page }) => {
  await usar(page, 'tirar-som-video');
  await comecar(page);
  const { nome, bytes } = await baixar(page, /Baixar video_sem_som\.(mp4|webm)/);
  expect(nome).toBe('video_sem_som.webm'); // o original é WEBM; MP4 fica MP4
  const i = await ler(bytes);
  expect(i.temAudio).toBe(false);
  expect(i.temVideo).toBe(true);
  expect(i.dur).toBeCloseTo(4, 0);
});

test('girar vídeo: 90° troca largura e altura', async ({ page }) => {
  await usar(page, 'girar-video');
  await page.getByLabel('Girar').selectOption('90');
  await comecar(page);
  const { bytes } = await baixar(page, /Baixar video_girado\./);
  const i = await ler(bytes);
  expect([i.w, i.h]).toEqual([180, 320]);
  expect(i.dur).toBeCloseTo(4, 0);
});

test('vídeo para GIF: GIF válido com os quadros pedidos', async ({ page }) => {
  await usar(page, 'video-para-gif');
  await page.getByLabel('Início (minutos:segundos)').fill('0:01');
  await page.getByLabel('Fim (minutos:segundos)').fill('0:03');
  await page.getByLabel('Largura do GIF').selectOption('320');
  await page.getByLabel('Quadros por segundo').selectOption('8');
  await comecar(page);
  const { nome, bytes } = await baixar(page, /Baixar clip\.gif/);
  expect(nome).toBe('clip.gif');
  expect(bytes.subarray(0, 6).toString()).toBe('GIF89a');
  expect(bytes.readUInt16LE(6)).toBe(320);
  let quadros = 0;
  for (let k = 0; k < bytes.length - 2; k++) if (bytes[k] === 0x21 && bytes[k + 1] === 0xf9 && bytes[k + 2] === 0x04) quadros++;
  expect(quadros).toBe(16);
});
