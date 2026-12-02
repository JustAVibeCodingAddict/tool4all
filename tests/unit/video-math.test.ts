import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ladoMenor } from '../../src/lib/video-math.ts';

test('ladoMenor: mais bits, mais resolução; nunca passa do original', () => {
  assert.equal(ladoMenor(2_000_000, 1080), 720);
  assert.equal(ladoMenor(800_000, 1080), 480);
  assert.equal(ladoMenor(300_000, 1080), 360);
  assert.equal(ladoMenor(2_000_000, 240), 240);
});
