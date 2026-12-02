// Lê o diretório central do ZIP e acusa arquivo com senha (bit 0 das flags), que o fflate não abre.
function temSenha(b: Uint8Array): boolean {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  for (let i = b.length - 22; i >= 0; i--) {
    if (v.getUint32(i, true) !== 0x06054b50) continue; // fim do diretório central
    let p = v.getUint32(i + 16, true);
    for (let n = v.getUint16(i + 10, true); n > 0 && p + 46 <= b.length && v.getUint32(p, true) === 0x02014b50; n--) {
      if (v.getUint16(p + 8, true) & 1) return true;
      p += 46 + v.getUint16(p + 28, true) + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return false;
  }
  return false;
}

export async function run(
  input: File[] | Record<string, unknown>,
  _options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const file = (input as File[])[0];
  onProgress(0.1, 'Lendo o ZIP…');
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (temSenha(bytes)) throw new Error('Este ZIP tem senha, e esta ferramenta ainda não abre ZIP com senha. Abra com o programa que você usou para criá-lo.');
  const { unzipSync } = await import('fflate');
  let itens: Record<string, Uint8Array>;
  try {
    itens = unzipSync(bytes);
  } catch {
    throw new Error('Não consegui abrir este arquivo. Ele pode estar danificado ou não ser um ZIP de verdade.');
  }
  const out = Object.entries(itens)
    .filter(([nome]) => !nome.endsWith('/')) // pastas vazias
    .map(([nome, dados]) => ({ name: nome.replace(/^(\.\.?\/)+/, ''), blob: new Blob([dados as BlobPart]) }));
  if (!out.length) throw new Error('Este ZIP está vazio.');
  onProgress(1, 'Pronto!');
  return out;
}
