// Desenha um QR code (PNG e SVG) a partir do texto. Usado por qr-code e pix-qr-code. Roda no worker.
export async function qrArquivos(texto: string, base: string, cor = '#000000', ecc: 'L' | 'M' | 'Q' | 'H' = 'M') {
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
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * M} ${n + 2 * M}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/><path d="${path}" fill="${cor}"/></svg>`;
  return [
    { name: `${base}.png`, blob: await canvas.convertToBlob({ type: 'image/png' }) },
    { name: `${base}.svg`, blob: new Blob([svg], { type: 'image/svg+xml' }) },
  ];
}
