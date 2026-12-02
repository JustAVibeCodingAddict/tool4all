import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { baixarPartes } from '../../src/lib/motor-partes.ts';

test('emenda os pedaços na ordem e descompacta .gz', async () => {
  const original = Buffer.from('motor de teste '.repeat(1000));
  const gz = gzipSync(original);
  const meio = Math.floor(gz.length / 2);
  const arquivos: Record<string, Uint8Array | string> = {
    '/m/x.gz.partes': '2', '/m/x.gz.parte-001': gz.subarray(0, meio), '/m/x.gz.parte-002': gz.subarray(meio),
  };
  const antes = globalThis.fetch;
  globalThis.fetch = (async (u: string) => (u in arquivos ? new Response(arquivos[u]) : new Response('', { status: 404 }))) as typeof fetch;
  try {
    let total = 0;
    const out = await baixarPartes('/m/x.gz', (n) => (total += n));
    assert.equal(Buffer.from(out).toString(), original.toString());
    assert.equal(total, gz.length);
    await assert.rejects(baixarPartes('/m/nao-existe.gz'), /Não consegui baixar o motor/);
  } finally {
    globalThis.fetch = antes;
  }
});
