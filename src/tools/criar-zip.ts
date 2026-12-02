export async function run(
  input: File[] | Record<string, unknown>,
  _options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const files = input as File[];
  if (!files.length) throw new Error('Escolha pelo menos um arquivo.');
  const { zipSync } = await import('fflate');
  const data: Record<string, Uint8Array> = {};
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Lendo ${f.name}…`);
    let name = f.name;
    for (let n = 2; name in data; n++) name = f.name.replace(/(\.[^.]*)?$/, ` (${n})$1`); // nomes repetidos
    data[name] = new Uint8Array(await f.arrayBuffer());
  }
  onProgress(0.9, 'Compactando…');
  const zip = zipSync(data, { level: 6 });
  onProgress(1, 'Pronto!');
  return [{ name: 'arquivos.zip', blob: new Blob([zip], { type: 'application/zip' }) }];
}
