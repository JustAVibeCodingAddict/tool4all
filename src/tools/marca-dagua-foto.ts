import { abrir, desenhar, salvar, nomeBase, tipoDe, EXT } from '../lib/imagem-comum';

export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const files = input as File[];
  const texto = String(options.texto ?? '').trim();
  if (!texto) throw new Error('Escreva o texto da marca d’água (por exemplo, seu nome).');
  const tam = ({ pequeno: 0.04, medio: 0.07, grande: 0.11 } as Record<string, number>)[String(options.tamanho)] ?? 0.07;
  const opac = Math.min(100, Math.max(5, Number(options.opacidade) || 50)) / 100;
  const cor = String(options.cor || '#ffffff');
  const pos = String(options.posicao ?? 'repetida');
  const out = [];
  for (const [i, f] of files.entries()) {
    onProgress(i / files.length, `Escrevendo na foto ${i + 1} de ${files.length}…`);
    const bmp = await abrir(f);
    const tipo = tipoDe(f);
    const { c, ctx } = desenhar(bmp, bmp.width, bmp.height, tipo === 'image/jpeg');
    bmp.close();
    const px = Math.round(Math.min(c.width, c.height) * tam);
    ctx.font = `bold ${px}px sans-serif`;
    ctx.globalAlpha = opac;
    ctx.fillStyle = cor;
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = px / 8; // sombra: o texto aparece em fundo claro e escuro
    ctx.textBaseline = 'middle';
    if (pos === 'repetida') {
      ctx.textAlign = 'center';
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate(-Math.PI / 6);
      const passoX = ctx.measureText(texto).width + px * 2, passoY = px * 3.5, raio = Math.hypot(c.width, c.height) / 2;
      for (let y = -raio; y < raio; y += passoY) for (let x = -raio; x < raio; x += passoX) ctx.fillText(texto, x + (Math.round(y / passoY) % 2 ? passoX / 2 : 0), y);
    } else if (pos === 'centro') {
      ctx.textAlign = 'center'; ctx.fillText(texto, c.width / 2, c.height / 2, c.width * 0.9);
    } else {
      ctx.textAlign = 'right'; ctx.fillText(texto, c.width - px, c.height - px, c.width * 0.9);
    }
    out.push({ name: `${nomeBase(f)}_marca.${EXT[tipo]}`, blob: await salvar(c, tipo, 0.95) });
  }
  onProgress(1, 'Pronto!');
  return out;
}
