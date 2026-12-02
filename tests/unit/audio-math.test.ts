import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTime, formatTime, softLimit } from '../../src/lib/audio-math.ts';

test('parseTime entende mm:ss, segundos e vírgula', () => {
  assert.equal(parseTime('1:05'), 65);
  assert.equal(parseTime('0:01,5'), 1.5);
  assert.equal(parseTime('90'), 90);
  assert.equal(parseTime('1:02:03'), 3723);
  assert.ok(Number.isNaN(parseTime('abc')));
  assert.ok(Number.isNaN(parseTime('')));
});
test('formatTime', () => assert.equal(formatTime(65.25), '1:05.3'));
test('softLimit nunca passa de 1 e não mexe no som baixo', () => {
  assert.equal(softLimit(0.5), 0.5);
  assert.ok(softLimit(10) <= 1 && softLimit(-10) >= -1);
  assert.ok(softLimit(1.2) > 0.9);
});
