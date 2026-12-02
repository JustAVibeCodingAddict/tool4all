import wasmUrl from 'zxing-wasm/reader/zxing_reader.wasm?url';

export async function run(
  input: File[] | Record<string, unknown>,
  _options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const file = (input as File[])[0];
  onProgress(0.1, 'Abrindo a imagem…');
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw new Error('Não consegui abrir esta imagem. Tente com uma foto JPG ou PNG, ou tire um print do QR code.');
  }
  let textos: string[] = [];

  // 1º o leitor do próprio navegador (rápido); se não existir ou não achar, o zxing-wasm.
  const BD = (globalThis as any).BarcodeDetector;
  if (BD) {
    try {
      onProgress(0.3, 'Procurando o código…');
      textos = (await new BD().detect(bmp)).map((b: { rawValue: string }) => b.rawValue).filter(Boolean);
    } catch { /* cai no zxing */ }
  }
  if (!textos.length) {
    onProgress(0.5, 'Procurando o código (leitor completo)…');
    const { prepareZXingModule, readBarcodes } = await import('zxing-wasm/reader');
    // O .wasm vem do próprio site (o padrão da biblioteca é o jsDelivr, que o CSP bloqueia).
    prepareZXingModule({ overrides: { locateFile: (p: string, prefix: string) => (p.endsWith('.wasm') ? wasmUrl : prefix + p) } });
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(bmp, 0, 0);
    const res = await readBarcodes(ctx.getImageData(0, 0, bmp.width, bmp.height), { tryHarder: true, tryRotate: true, tryInvert: true, maxNumberOfSymbols: 10 });
    textos = res.filter((r) => r.isValid && r.text).map((r) => r.text);
  }
  bmp.close();
  if (!textos.length) throw new Error('Não encontrei nenhum QR code ou código de barras nesta imagem. Tente uma foto mais de perto, com boa luz e sem reflexo.');
  onProgress(1, 'Pronto!');
  return [{ name: 'texto_do_qrcode.txt', blob: new Blob([textos.join('\n\n')], { type: 'text/plain' }) }];
}
