import { test } from 'node:test';
import assert from 'node:assert/strict';
import { valorPorExtenso as v } from '../../src/lib/extenso.ts';

test('valor por extenso', () => {
  const casos: [number, string][] = [
    [0.01, 'um centavo'],
    [0.5, 'cinquenta centavos'],
    [1, 'um real'],
    [1.01, 'um real e um centavo'],
    [2, 'dois reais'],
    [21, 'vinte e um reais'],
    [100, 'cem reais'],
    [101, 'cento e um reais'],
    [115.5, 'cento e quinze reais e cinquenta centavos'],
    [1000, 'mil reais'],
    [1001, 'mil e um reais'],
    [1100, 'mil e cem reais'],
    [1500, 'mil e quinhentos reais'],
    [2100, 'dois mil e cem reais'],
    [2345.67, 'dois mil trezentos e quarenta e cinco reais e sessenta e sete centavos'],
    [10000, 'dez mil reais'],
    [100000, 'cem mil reais'],
    [101000, 'cento e um mil reais'],
    [1000000, 'um milhão de reais'],
    [2000000, 'dois milhões de reais'],
    [1000001, 'um milhão e um reais'],
    [1500000, 'um milhão e quinhentos mil reais'],
    [2345678.9, 'dois milhões trezentos e quarenta e cinco mil seiscentos e setenta e oito reais e noventa centavos'],
    [1000000000, 'um bilhão de reais'],
    [0, 'zero reais'],
    [19.99, 'dezenove reais e noventa e nove centavos'],
    [0.29, 'vinte e nove centavos'], // 0.29*100 = 28.999… não pode virar 28
  ];
  for (const [n, txt] of casos) assert.equal(v(n), txt, String(n));
  assert.throws(() => v(-1));
});
