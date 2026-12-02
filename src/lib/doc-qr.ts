// Desenha um QR code (PNG e SVG) a partir do texto. Usado por qr-code e pix-qr-code. Roda no worker.
export async function qrArquivos(texto: string, base: string, cor = '#000000', ecc: 'L' | 'M' | 'Q' | 'H' = 'M', logo?: Blob) {
  if (logo) ecc = 'H'; // logo tapa parte do desenho: precisa da correção máxima
  const QRCode = (await import('qrcode')).default;
  let qr;
  try {
    qr = QRCode.create(texto, { errorCorrectionLevel: ecc });
  } catch {
    throw new Error('O texto é grande demais para caber num QR code. Use um texto mais curto.');
  }
  const n = qr.modules.size;
  const dark = (x: number, y: number) => !!qr.modules.data[y * n + x];
  const M = 4; // margem de 4 módulos, como manda o padrão
  const px = Math.max(4, Math.ceil(1024 / (n + 2 * M)));

  const canvas = new OffscreenCanvas((n + 2 * M) * px, (n + 2 * M) * px);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = cor;
  let path = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (dark(x, y)) {
    ctx.fillRect((x + M) * px, (y + M) * px, px, px);
    path += `M${x + M} ${y + M}h1v1h-1z`;
  }
  let img = '';
  if (logo) {
    let bmp: ImageBitmap;
    try { bmp = await createImageBitmap(logo); } catch { throw new Error('Não consegui abrir a imagem do logo. Use um JPG ou PNG.'); }
    const lado = 0.4 * n * px; // 0,4 x 0,4 = 16% da área do QR (H aguenta até 30%)
    const k = Math.min(lado / bmp.width, lado / bmp.height);
    const w = bmp.width * k, h = bmp.height * k, x = (canvas.width - w) / 2, y = (canvas.height - h) / 2, pad = px;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - pad, y - pad, w + 2 * pad, h + 2 * pad);
    ctx.drawImage(bmp, x, y, w, h);
    const c2 = new OffscreenCanvas(Math.round(w), Math.round(h));
    c2.getContext('2d')!.drawImage(bmp, 0, 0, c2.width, c2.height);
    const b64 = btoa(String.fromCharCode(...new Uint8Array(await (await c2.convertToBlob({ type: 'image/png' })).arrayBuffer())));
    const u = px; // unidade do SVG = 1 módulo
    img = `<rect x="${(x - pad) / u}" y="${(y - pad) / u}" width="${(w + 2 * pad) / u}" height="${(h + 2 * pad) / u}" fill="#ffffff"/><image x="${x / u}" y="${y / u}" width="${w / u}" height="${h / u}" href="data:image/png;base64,${b64}"/>`;
    bmp.close();
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * M} ${n + 2 * M}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/><path d="${path}" fill="${cor}"/>${img}</svg>`;
  return [
    { name: `${base}.png`, blob: await canvas.convertToBlob({ type: 'image/png' }) },
    { name: `${base}.svg`, blob: new Blob([svg], { type: 'image/svg+xml' }) },
  ];
}
