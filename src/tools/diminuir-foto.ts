import { abrir, desenhar, salvar, numero } from '../lib/imagem-comum';

/** Acha o JPG com maior qualidade que cabe em `alvo` bytes; se nem na qualidade mínima couber, diminui a foto. */
export async function run(input: File[] | Record<string, unknown>, options: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const f = (input as File[])[0];
  const kb = options.alvo === 'outro' ? numero(options.outro, 'Outro valor em KB', 5) : numero(options.alvo ?? 100, 'Tamanho em KB', 5);
  const alvo = Math.floor(kb * 1000); // 1000 e não 1024: cabe também em site que conta "KB" de jeito mais rígido
  const bmp = await abrir(f);
  const QMIN = 0.4;
  // Pula tentativas sem esperança: foto de 12 MP nunca cabe em 100 KB sem encolher.
  let escala = Math.min(1, Math.sqrt((alvo * 40) / (bmp.width * bmp.height)));
  try {
    for (let volta = 0; volta < 12; volta++) {
      const w = Math.round(bmp.width * escala), h = Math.round(bmp.height * escala);
      if (Math.min(w, h) < 48) break;
      onProgress(volta / 12, volta ? `Foto ainda grande, diminuindo as medidas (${w}×${h})…` : 'Ajustando a qualidade…');
      const { c } = desenhar(bmp, w, h, true);
      let melhor: Blob | null = null;
      let ultimo = 0;
      let lo = QMIN, hi = 0.95;
      const topo = await salvar(c, 'image/jpeg', hi);
      if (topo.size <= alvo) melhor = topo;
      else {
        const base = await salvar(c, 'image/jpeg', lo);
        ultimo = base.size;
        if (base.size <= alvo) {
          melhor = base;
          for (let i = 0; i < 6; i++) {
            const mid = (lo + hi) / 2;
            const b = await salvar(c, 'image/jpeg', mid);
            if (b.size <= alvo) { melhor = b; lo = mid; } else hi = mid;
          }
        }
      }
      if (melhor) {
        onProgress(1, 'Pronto!');
        return [{ name: `foto_${kb}kb.jpg`, blob: melhor }];
      }
      escala *= Math.min(0.9, Math.max(0.5, Math.sqrt(alvo / ultimo) * 0.95));
    }
  } finally { bmp.close(); }
  throw new Error(`Não consegui deixar esta foto com ${kb} KB sem estragar de vez. Tente um valor maior.`);
}
