import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { lerPaginas, telaParaPdf, abrirPdf, MSG_SENHA, MSG_ABRIR } from '../../src/lib/pdf-util.ts';

test('lerPaginas: faixas, ordem digitada e erros em português', () => {
  assert.deepEqual(lerPaginas('1-3, 5', 5), [0, 1, 2, 4]);
  assert.deepEqual(lerPaginas('5;2', 5), [4, 1]);
  assert.throws(() => lerPaginas('6', 5), /tem 5 páginas/);
  assert.throws(() => lerPaginas('3-1', 5), /ao contrário/);
  assert.throws(() => lerPaginas('abc', 5), /Não entendi/);
  assert.throws(() => lerPaginas(' , ', 5), /Escreva quais páginas/);
});

test('telaParaPdf: cantos da tela em página 200x100 com /Rotate', () => {
  // sem giro: topo-esquerdo da tela = (0, altura)
  assert.deepEqual(telaParaPdf(0, 0, 200, 100, 0), { x: 0, y: 100 });
  // giro 90: a tela é 100 de largura por 200 de altura; topo-esquerdo da tela = canto de baixo à esquerda do PDF
  assert.deepEqual(telaParaPdf(0, 0, 200, 100, 90), { x: 0, y: 0 });
  assert.deepEqual(telaParaPdf(100, 200, 200, 100, 90), { x: 200, y: 100 });
  assert.deepEqual(telaParaPdf(0, 0, 200, 100, 180), { x: 200, y: 0 });
  assert.deepEqual(telaParaPdf(0, 0, 200, 100, 270), { x: 200, y: 100 });
});

test('abrirPdf: PDF com senha e arquivo quebrado dão mensagem clara', async () => {
  const d = await PDFDocument.create();
  d.addPage();
  const bytes = await d.save({ useObjectStreams: false });
  const txt = Buffer.from(bytes).toString('latin1').replace('/Root', '/Encrypt << /Filter /Standard >> /Root');
  await assert.rejects(abrirPdf(new File([Buffer.from(txt, 'latin1')], 's.pdf')), { message: MSG_SENHA });
  await assert.rejects(abrirPdf(new File(['isto não é pdf'], 'x.pdf')), { message: MSG_ABRIR });
});
