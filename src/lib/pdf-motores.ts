// qpdf (senha) e Ghostscript (diminuir) em WebAssembly, servidos pelo próprio site em /motores/ (scripts/motores.mjs).

/** Roda o qpdf. "@in" e "@out" nos argumentos viram os arquivos temporários. Instância nova a cada chamada. */
export async function qpdf(args: string[], entrada: Uint8Array, saida = false) {
  const { default: criar } = await import('@neslinesli93/qpdf-wasm');
  const { version } = (await import('@neslinesli93/qpdf-wasm/package.json')).default;
  let erro = '';
  const q = await (criar as unknown as (o: object) => Promise<import('@neslinesli93/qpdf-wasm').QpdfInstance>)({
    locateFile: () => `/motores/@neslinesli93/qpdf-wasm@${version}/qpdf.wasm`,
    print: (t: string) => { erro += t + '\n'; }, printErr: (t: string) => { erro += t + '\n'; },
  });
  (q.FS as unknown as { writeFile(p: string, d: Uint8Array): void }).writeFile('/entrada.pdf', entrada);
  let codigo: number;
  try { codigo = q.callMain(args.map((a) => (a === '@in' ? '/entrada.pdf' : a === '@out' ? '/saida.pdf' : a))); }
  catch (e) { codigo = typeof e === 'object' && e && 'status' in e ? Number((e as { status: number }).status) : 2; }
  let bytes: Uint8Array | undefined;
  if (saida && codigo !== 2) { try { bytes = q.FS.readFile('/saida.pdf'); } catch { /* sem saída */ } }
  return { codigo, erro, bytes };
}

/** Ghostscript: reescreve o PDF com as opções dadas (ex.: -dPDFSETTINGS=/ebook). */
export async function gs(entrada: Uint8Array, opcoes: string[]): Promise<Uint8Array> {
  const { default: criar } = await import('@jspawn/ghostscript-wasm/gs.js');
  const { version } = (await import('@jspawn/ghostscript-wasm/package.json')).default;
  const m = await (criar as unknown as (o: object) => Promise<{ FS: any; callMain(a: string[]): number }>)({
    locateFile: (f: string) => `/motores/@jspawn/ghostscript-wasm@${version}/${f}`,
    print: () => {}, printErr: () => {},
  });
  m.FS.writeFile('entrada.pdf', entrada);
  m.callMain(['-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.5', '-dNOPAUSE', '-dBATCH', '-dQUIET', '-sOutputFile=saida.pdf', ...opcoes, 'entrada.pdf']);
  return m.FS.readFile('saida.pdf');
}
