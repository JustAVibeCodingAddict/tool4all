import { abrirComPdfjs } from '../lib/pdf-pdfjs';
import { semExt, zipar, type Progresso, type Saida } from '../lib/pdf-util';

// Roda na tela (mainThread) porque o desenho da página precisa de <canvas>; a leitura do PDF continua num worker do pdf.js.
export async function run(input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const doc = await abrirComPdfjs(file);
  const png = o.formato === 'png';
  const dpi = Number(o.dpi) || 150;
  const base = semExt(file.name);
  const out: Saida = [];
  for (let n = 1; n <= doc.numPages; n++) {
    onProgress((n - 1) / doc.numPages, `Convertendo página ${n} de ${doc.numPages}…`);
    const page = await doc.getPage(n);
    let vp = page.getViewport({ scale: dpi / 72 });
    // limite de segurança para celular fraco (memória do canvas)
    const k = Math.min(1, 6000 / Math.max(vp.width, vp.height));
    if (k < 1) vp = page.getViewport({ scale: (dpi / 72) * k });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, canvas, viewport: vp }).promise;
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, png ? 'image/png' : 'image/jpeg', 0.9));
    canvas.width = canvas.height = 0;
    if (!blob) throw new Error('A página ficou grande demais para este aparelho. Escolha uma resolução menor.');
    out.push({ name: `${base}_pagina_${n}.${png ? 'png' : 'jpg'}`, blob });
  }
  onProgress(1, 'Pronto!');
  if (out.length === 1) return out;
  return [{ name: `${base}_imagens.zip`, blob: await zipar(out) }];
}
