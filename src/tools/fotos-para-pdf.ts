import { pdfBlob, type Progresso, type Saida } from '../lib/pdf-util';

const tipo = (b: Uint8Array) =>
  b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b[0] === 0x89 && b[1] === 0x50 ? 'png' : 'outro';

// Foto de celular em JPEG pode vir "deitada" (orientação no EXIF): então passa pelo navegador, que endireita.
const temExif = (b: Uint8Array) => new TextDecoder('latin1').decode(b.subarray(0, 65536)).includes('Exif\0\0');

async function decodificar(file: File): Promise<ImageBitmap> {
  if (/\.hei[cf]$/i.test(file.name) || /hei[cf]/i.test(file.type)) {
    const { heicTo } = await import('heic-to/csp');
    return heicTo({ blob: file, type: 'bitmap' });
  }
  try { return await createImageBitmap(file); } catch {
    throw new Error(`Não consegui abrir “${file.name}” como foto. Use JPG, PNG, WebP ou HEIC.`);
  }
}

export async function run(input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const files = input as File[];
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const a4 = o.pagina !== 'foto';
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Foto ${i + 1} de ${files.length}…`);
    let bytes = new Uint8Array(await f.arrayBuffer());
    const t = tipo(bytes);
    let img;
    if (t === 'png' || (t === 'jpg' && !temExif(bytes))) {
      img = t === 'png' ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    } else {
      const bmp = await decodificar(f);
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bmp, 0, 0); bmp.close();
      bytes = new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg', quality: 0.92 })).arrayBuffer());
      img = await doc.embedJpg(bytes);
    }
    const { width: w, height: h } = img;
    if (!a4) { doc.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h }); continue; }
    const [pw, ph] = w > h ? [841.89, 595.28] : [595.28, 841.89];
    const m = 28;
    const k = Math.min((pw - 2 * m) / w, (ph - 2 * m) / h);
    doc.addPage([pw, ph]).drawImage(img, { x: (pw - w * k) / 2, y: (ph - h * k) / 2, width: w * k, height: h * k });
  }
  onProgress(0.95, 'Salvando…');
  const out = await doc.save();
  onProgress(1, 'Pronto!');
  return [{ name: 'fotos.pdf', blob: pdfBlob(out) }];
}
