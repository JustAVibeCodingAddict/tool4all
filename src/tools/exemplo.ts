// Ferramenta de exemplo (só para o teste da página-modelo). Modelo do contrato para os construtores.
export async function run(
  input: File[] | Record<string, unknown>,
  options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const files = input as File[];
  const out = [];
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Arquivo ${i + 1} de ${files.length}…`);
    const text = await f.text();
    const res = options.caixa === 'minusculas' ? text.toLowerCase() : text.toUpperCase();
    out.push({ name: f.name.replace(/(\.[^.]*)?$/, '_convertido.txt'), blob: new Blob([res], { type: 'text/plain' }) });
  }
  onProgress(1, 'Pronto!');
  return out;
}
