import { version } from 'libarchive.js/package.json';

const MAX_LINKS = 30; // acima disso a lista vira só o ZIP com tudo (lista enorme é ruim no celular)

type Item = { name: string; blob: Blob };

function achatar(no: any, prefixo = ''): Item[] {
  return Object.entries(no).flatMap(([nome, v]) =>
    v instanceof Blob ? [{ name: prefixo + nome, blob: v as Blob }] : achatar(v, `${prefixo}${nome}/`));
}

export async function run(
  input: File[] | Record<string, unknown>,
  _options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<Item[]> {
  const file = (input as File[])[0];
  if (/\.part0*([2-9]|[1-9]\d+)\.rar$|\.r\d\d$|\.7z\.0*([2-9]|[1-9]\d+)$/i.test(file.name))
    throw new Error('Este arquivo é só um pedaço de um arquivo dividido em partes. Coloque todas as partes na mesma pasta e use um programa no computador (como 7-Zip ou WinRAR) para abrir a primeira parte.');
  if (/\.part0*1\.rar$|\.7z\.0*1$/i.test(file.name))
    throw new Error('Este arquivo está dividido em partes, e esta ferramenta abre só arquivos inteiros. Use um programa no computador (como 7-Zip ou WinRAR) para abrir todas as partes juntas.');

  onProgress(0.1, 'Preparando o leitor…');
  const { Archive } = await import('libarchive.js');
  Archive.init({ workerUrl: `/motores/libarchive.js-${version}/worker-bundle.js` });
  let arq: Awaited<ReturnType<typeof Archive.open>>;
  try {
    arq = await Promise.race([
      Archive.open(file),
      new Promise<never>((_, no) => setTimeout(() => no(new Error('tempo')), 60000)),
    ]);
  } catch {
    throw new Error('Não consegui abrir este arquivo. Ele pode estar danificado ou ser de um formato que não conheço.');
  }
  try {
    onProgress(0.3, 'Lendo o arquivo…');
    const SENHA = 'Este arquivo tem senha, e esta ferramenta ainda não abre RAR ou 7z com senha (o leitor que usamos não consegue). Use o 7-Zip ou o WinRAR no computador.';
    if (await arq.hasEncryptedData().catch(() => null)) throw new Error(SENHA);
    onProgress(0.5, 'Abrindo os arquivos de dentro…');
    let itens: Item[];
    try {
      itens = achatar(await arq.extractFiles());
    } catch (e) {
      throw new Error(/encrypt|passphrase|password/i.test(String((e as Error).message)) ? SENHA : 'Não consegui abrir este arquivo. Ele pode estar danificado.');
    }
    if (!itens.length) throw new Error('Este arquivo está vazio.');
    if (itens.length === 1) { onProgress(1, 'Pronto!'); return itens; }
    onProgress(0.9, 'Montando o ZIP com tudo…');
    const { zipSync } = await import('fflate');
    const dados: Record<string, Uint8Array> = {};
    for (const i of itens) dados[i.name] = new Uint8Array(await i.blob.arrayBuffer());
    const zip = { name: file.name.replace(/\.[^.]+$/, '') + '-tudo.zip', blob: new Blob([zipSync(dados, { level: 1 }) as BlobPart]) };
    onProgress(1, 'Pronto!');
    return itens.length > MAX_LINKS ? [zip] : [zip, ...itens];
  } finally {
    arq.close();
  }
}
