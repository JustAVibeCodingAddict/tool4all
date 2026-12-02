import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agruparLinhas, agruparParagrafos, tamanhoCorpo, montarGrade, numeroBR, type Item } from '../../src/lib/pdf-layout.ts';

const it = (str: string, x: number, y: number, size = 12): Item => ({ str, x, y, w: str.length * size * 0.5, size });

test('numeroBR: formato brasileiro vira número; códigos continuam texto', () => {
  assert.equal(numeroBR('1.234,56'), 1234.56);
  assert.equal(numeroBR('R$ 10,50'), 10.5);
  assert.equal(numeroBR('-2.000'), -2000);
  assert.equal(numeroBR('0,5'), 0.5);
  assert.equal(numeroBR('42'), 42);
  for (const t of ['012.345.678-90', '01234-567', '007', '12/05/2024', 'abc', '1,2,3']) assert.equal(numeroBR(t), undefined, t);
});

test('parágrafos: junta linhas próximas, quebra no espaço maior, título pelo tamanho', () => {
  const itens = [it('Título', 50, 700, 24), it('Linha um', 50, 650), it('linha dois', 50, 636), it('Outro parágrafo', 50, 600)];
  const linhas = agruparLinhas(itens);
  const ps = agruparParagrafos(linhas, tamanhoCorpo(linhas));
  assert.deepEqual(ps.map((p) => [p.titulo, p.itens.map((i) => i.str).join('')]), [[1, 'Título'], [0, 'Linha um linha dois'], [0, 'Outro parágrafo']]);
});

test('grade: colunas alinhadas por x e linhas por y', () => {
  const itens = [
    it('Nome', 50, 700), it('Valor', 200, 700), it('CPF', 300, 700),
    it('Ana', 50, 686), it('1.234,56', 200, 686), it('012.345.678-90', 300, 686),
    it('Bia', 51, 672), it('9,00', 201, 672), it('111.222.333-44', 300, 672),
  ];
  assert.deepEqual(montarGrade(agruparLinhas(itens)), [['Nome', 'Valor', 'CPF'], ['Ana', '1.234,56', '012.345.678-90'], ['Bia', '9,00', '111.222.333-44']]);
});
