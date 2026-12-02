import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchTools, toolsForFile, normalize } from '../../src/lib/search.ts';
import { tools, categories, popular } from '../../src/data/tools.ts';

const first = (q: string) => searchTools(q, tools)[0]?.id;

test('catálogo: 62 ferramentas, ids únicos, categorias e "mais usadas" válidas', () => {
  assert.equal(tools.length, 62);
  assert.equal(new Set(tools.map((t) => t.id)).size, 62);
  const cats = new Set(categories.map((c) => c.id));
  for (const t of tools) assert.ok(cats.has(t.category), t.id);
  for (const id of popular) assert.ok(tools.some((t) => t.id === id), id);
  assert.equal(tools.filter((t) => t.phase === 1).length, 38);
});

test('normaliza acento, maiúscula e pontuação', () => {
  assert.equal(normalize('Áudio do Zap!'), 'audio do zap');
  assert.equal(normalize('Karaokê'), 'karaoke');
});

test('busca do jeito que as pessoas escrevem', () => {
  assert.equal(first('áudio do zap'), 'audio-whatsapp-mp3');
  assert.equal(first('audio do whats'), 'audio-whatsapp-mp3');
  assert.equal(first('foto do concurso'), 'diminuir-foto');
  assert.equal(first('boleto com senha'), 'tirar-senha-pdf');
  assert.equal(first('qr code pix'), 'pix-qr-code');
  assert.equal(first('3x4'), 'foto-3x4');
  assert.equal(first('gov'), 'diminuir-pdf');
  assert.equal(first('karaokê'), 'separar-voz');
  assert.equal(first('legenda'), 'legenda-automatica');
  assert.equal(first('rar'), 'abrir-rar');
  assert.equal(first('juntar pdf'), 'juntar-pdf');
  assert.equal(first('currículo'), 'curriculo');
  assert.equal(first('heic'), 'converter-foto');
});

test('busca vazia ou sem sentido não quebra', () => {
  assert.deepEqual(searchTools('', tools), []);
  assert.deepEqual(searchTools('de para', tools), []);
  assert.deepEqual(searchTools('xyzwq', tools), []);
});

test('solte um arquivo: decide pela extensão e pelo tipo', () => {
  const ids = (name: string, type = '') => toolsForFile({ name, type }, tools).map((t) => t.id);
  const pdf = ids('conta.PDF', 'application/pdf');
  assert.ok(pdf.includes('juntar-pdf') && pdf.includes('diminuir-pdf'));
  assert.ok(!pdf.includes('converter-foto'));
  assert.equal(pdf.at(-1), 'criar-zip'); // "qualquer arquivo" no fim
  // áudio do WhatsApp às vezes chega sem tipo
  assert.equal(ids('PTT-20240101-WA0001.opus')[0], 'audio-whatsapp-mp3');
  assert.ok(ids('IMG_0001.HEIC').includes('converter-foto'));
  assert.ok(ids('video.mov', 'video/quicktime').includes('cortar-video'));
  assert.ok(!ids('x.mp4', 'video/mp4').includes('qr-code')); // formulário não recebe arquivo
});
