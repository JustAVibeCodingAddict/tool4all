import { abrirComPdfjs } from '../lib/pdf-pdfjs';
import { pdfBlob, semExt, type Progresso, type Saida } from '../lib/pdf-util';

const DPI = 200;
const LADO_MAX = 3600; // px; limita a memória em celular fraco

// Roda na tela (mainThread) porque desenhar a página precisa de <canvas>; o OCR em si roda no worker do tesseract.js.
export async function run(input: unknown, _o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const files = input as File[];
  const { PDFDocument } = await import('pdf-lib');
  const { createWorker } = await import('tesseract.js');
  const base = `/motores`;
  const [tess, core, por] = await Promise.all([
    import('tesseract.js/package.json'), import('tesseract.js-core/package.json'), import('@tesseract.js-data/por/package.json'),
  ]);

  // Cada "página" vira uma função que devolve um JPEG.
  type Pag = () => Promise<Blob>;
  const paginas: Pag[] = [];
  for (const f of files) {
    if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') {
      const doc = await abrirComPdfjs(f);
      let comTexto = 0;
      for (let n = 1; n <= doc.numPages; n++) {
        const { items } = await (await doc.getPage(n)).getTextContent();
        if (items.map((i) => ('str' in i ? i.str : '')).join('').trim().length >= 10) comTexto++;
      }
      if (comTexto === doc.numPages) throw new Error('Este PDF já tem texto: não precisa de OCR. Para copiar o texto, use a ferramenta “Copiar texto do PDF”.');
      for (let n = 1; n <= doc.numPages; n++) {
        paginas.push(async () => {
          const page = await doc.getPage(n);
          const vp0 = page.getViewport({ scale: DPI / 72 });
          const vp = page.getViewport({ scale: (DPI / 72) * Math.min(1, LADO_MAX / Math.max(vp0.width, vp0.height)) });
          const c = document.createElement('canvas');
          c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
          const ctx = c.getContext('2d')!;
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, canvas: c, viewport: vp }).promise;
          return paraJpeg(c);
        });
      }
    } else {
      paginas.push(async () => {
        let bmp: ImageBitmap;
        try { bmp = await createImageBitmap(f); } catch { throw new Error(`Não consegui abrir a foto “${f.name}”. Use JPG, PNG ou WEBP.`); }
        const k = Math.min(1, LADO_MAX / Math.max(bmp.width, bmp.height));
        const c = document.createElement('canvas');
        c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(bmp, 0, 0, c.width, c.height);
        return paraJpeg(c);
      });
    }
  }

  onProgress(0, 'Preparando o leitor de texto…');
  const origem = location.origin;
  const worker = await createWorker('por', 1, {
    workerPath: `${origem}${base}/tesseract.js@${tess.default.version}/worker.min.js`,
    corePath: `${origem}${base}/tesseract.js-core@${core.default.version}`,
    langPath: `${origem}${base}/@tesseract.js-data/por@${por.default.version}`,
    workerBlobURL: false,
    cacheMethod: 'none',
  });
  const saida = await PDFDocument.create();
  const textos: string[] = [];
  try {
    await worker.setParameters({ user_defined_dpi: String(DPI) });
    for (const [i, pag] of paginas.entries()) {
      onProgress(i / paginas.length, `Lendo página ${i + 1} de ${paginas.length}…`);
      const jpeg = await pag();
      const { data } = await worker.recognize(jpeg, {}, { pdf: true, text: true });
      textos.push(data.text.trim());
      const um = await PDFDocument.load(new Uint8Array(data.pdf!));
      for (const p of await saida.copyPages(um, um.getPageIndices())) saida.addPage(p);
    }
  } finally {
    await worker.terminate();
  }
  onProgress(1, 'Pronto!');
  const nome = semExt(files[0].name);
  return [
    { name: `${nome}_ocr.pdf`, blob: pdfBlob(await saida.save()) },
    { name: `${nome}_ocr.txt`, blob: new Blob([textos.join('\n\n')], { type: 'text/plain;charset=utf-8' }) },
  ];
}

async function paraJpeg(c: HTMLCanvasElement): Promise<Blob> {
  const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
  c.width = c.height = 0;
  if (!b) throw new Error('A página ficou grande demais para este aparelho. Tente num computador.');
  return b;
}
