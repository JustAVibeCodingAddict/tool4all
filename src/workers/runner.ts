// Roda a ferramenta fora da tela (Web Worker) para a página nunca travar.
// Cada src/tools/<id>.ts vira um pedaço separado, baixado só quando aquela ferramenta é usada.
const mods = import.meta.glob('../tools/*.ts');

self.onmessage = async (e: MessageEvent<{ id: string; input: unknown; options: Record<string, unknown> }>) => {
  const { id, input, options } = e.data;
  try {
    const load = mods[`../tools/${id}.ts`];
    if (!load) throw new Error(`Ferramenta "${id}" não encontrada.`);
    const { run } = (await load()) as { run: Function };
    const out = await run(input, options, (fraction: number, label: string) =>
      self.postMessage({ type: 'progress', fraction, label }));
    self.postMessage({ type: 'done', out });
  } catch (err) {
    self.postMessage({ type: 'error', message: err instanceof Error ? err.message : String(err) });
  }
};
