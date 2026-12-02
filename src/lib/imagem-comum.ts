// Peças comuns das ferramentas de foto. Tudo roda no aparelho (Canvas); roda em Worker ou na tela.
export type Tipo = 'image/jpeg' | 'image/png' | 'image/webp';
export const EXT: Record<Tipo, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

const ehHeic = (f: File) => /^image\/hei[cf]/.test(f.type) || /\.hei[cf]$/i.test(f.name);

/** Abre a foto já na posição certa (respeita a orientação do celular). HEIC só carrega o motor quando precisa. */
export async function abrir(f: File): Promise<ImageBitmap> {
  try {
    if (ehHeic(f)) {
      const { heicTo } = await import('heic-to/csp');
      return await heicTo({ blob: f, type: 'bitmap' });
    }
    return await createImageBitmap(f, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(`Não consegui abrir "${f.name}". Confira se é uma foto (JPG, PNG, WEBP ou HEIC) e se o arquivo não está danificado.`);
  }
}

/** Canvas novo; com fundoBranco pinta de branco antes (JPG não tem transparência). */
export function novoCanvas(w: number, h: number, fundoBranco = false) {
  const c = new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  const ctx = c.getContext('2d')!;
  if (fundoBranco) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
  ctx.imageSmoothingQuality = 'high';
  return { c, ctx };
}

/** Desenha a foto inteira, em outro tamanho. */
export function desenhar(src: ImageBitmap | OffscreenCanvas, w: number, h: number, fundoBranco = false) {
  const r = novoCanvas(w, h, fundoBranco);
  r.ctx.drawImage(src, 0, 0, r.c.width, r.c.height);
  return r;
}

export async function salvar(c: OffscreenCanvas, tipo: Tipo, qualidade = 0.92): Promise<Blob> {
  const b = await c.convertToBlob({ type: tipo, quality: qualidade });
  // Navegador sem suporte ao formato devolve PNG: avisa em vez de entregar arquivo trocado.
  if (b.type !== tipo) throw new Error(`Este navegador não consegue gerar ${EXT[tipo].toUpperCase()}. Escolha JPG ou PNG.`);
  return b;
}

/** PNG continua PNG (pode ter transparência); o resto sai JPG. */
export const tipoDe = (f: File): Tipo => (f.type === 'image/png' ? 'image/png' : 'image/jpeg');

export const nomeBase = (f: File) => f.name.replace(/\.[^.]*$/, '') || 'foto';

export function numero(v: unknown, nome: string, min = 1): number {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min) throw new Error(`Preencha "${nome}" com um número maior ou igual a ${min}.`);
  return n;
}
