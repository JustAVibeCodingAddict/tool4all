// Baixa um motor que o build cortou em pedaços (scripts/motores.mjs com `partes: true`) e emenda de volta.
// Se o nome terminar em .gz, descompacta no navegador. Tudo vem do próprio site.
export async function baixarPartes(url: string, onBytes?: (n: number) => void): Promise<Uint8Array> {
  const pedir = async (u: string) => {
    const r = await fetch(u);
    if (!r.ok) throw new Error('Não consegui baixar o motor. Confira a internet e tente de novo.');
    return r;
  };
  const n = Number(await (await pedir(`${url}.partes`)).text());
  const pedacos = await Promise.all(Array.from({ length: n }, async (_, i) => {
    const b = new Uint8Array(await (await pedir(`${url}.parte-${String(i + 1).padStart(3, '0')}`)).arrayBuffer());
    onBytes?.(b.length);
    return b;
  }));
  const blob = new Blob(pedacos);
  if (!url.endsWith('.gz')) return new Uint8Array(await blob.arrayBuffer());
  return new Uint8Array(await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
