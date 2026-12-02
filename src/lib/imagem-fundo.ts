// Tira o fundo da foto no aparelho: modelo ISNet "small" (do pacote @imgly/background-removal-data) rodando no
// onnxruntime-web (WASM). Os arquivos vêm do próprio site (/motores/...), nada de CDN. Rode em Worker: é pesado.
// Não usamos a função pronta do @imgly: ela monta código com `new Function`, que o CSP do site proíbe.
import { version as dadosVersao } from '@imgly/background-removal-data/package.json';

export type Progresso = (fracao: number, texto: string) => void;
const ORT = '1.21.0'; // versão do onnxruntime-web instalada (o .mjs e o .wasm têm de ser da mesma versão)
const LADO = 1024; // tamanho que o modelo espera
const mb = (n: number) => Math.round(n / 1e6);

let sessao: Promise<import('onnxruntime-web/wasm').InferenceSession> | null = null;

async function baixar(url: string, aoAndar: (bytes: number) => void): Promise<Blob> {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error('Não consegui baixar o motor que tira o fundo. Confira a conexão e tente de novo.');
  const partes: Uint8Array[] = [];
  const leitor = r.body.getReader();
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    partes.push(value); aoAndar(value.length);
  }
  return new Blob(partes as BlobPart[]);
}

function abrirSessao(onProgress: Progresso) {
  return (sessao ??= (async () => {
    const base = `${location.origin}/motores/`;
    const dados = `${base}@imgly/background-removal-data@${dadosVersao}/`;
    const ortDir = `${base}onnxruntime-web@${ORT}/`;
    const res = (await (await fetch(`${dados}resources.json`)).json())['/models/small'] as { size: number; chunks: { hash: string }[] };
    const wasmTam = Number((await fetch(`${ortDir}ort-wasm-simd-threaded.wasm`, { method: 'HEAD' })).headers.get('content-length')) || 12_666_427;
    const total = res.size + wasmTam;
    let feito = 0;
    const andou = (n: number) => { feito += n; onProgress(Math.min(0.6, (feito / total) * 0.6), `Baixando o motor: ${mb(feito)} de ${mb(total)} MB (só na primeira vez)…`); };
    onProgress(0, 'Preparando o motor…');
    const [modelo, wasm] = await Promise.all([
      Promise.all(res.chunks.map((c) => baixar(`${dados}${c.hash}`, andou))).then((p) => new Blob(p).arrayBuffer()),
      baixar(`${ortDir}ort-wasm-simd-threaded.wasm`, andou),
    ]);
    const ort = await import('onnxruntime-web/wasm');
    // O .mjs vai pela URL do site (o CSP não deixa importar de blob:); o .wasm pode ir de blob.
    ort.env.wasm.wasmPaths = { mjs: `${ortDir}ort-wasm-simd-threaded.mjs`, wasm: URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' })) };
    ort.env.wasm.numThreads = crossOriginIsolated ? navigator.hardwareConcurrency || 4 : 1;
    return ort.InferenceSession.create(modelo, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
  })().catch((e) => { sessao = null; throw e; }));
}

/** Devolve a foto (PNG) com o fundo transparente, na mesma resolução. */
export async function removerFundo(foto: Blob, onProgress: Progresso): Promise<Blob> {
  let s;
  try { s = await abrirSessao(onProgress); } catch (e) {
    console.error('removerFundo', e);
    throw new Error(e instanceof Error && e.message.startsWith('Não consegui') ? e.message : 'Não consegui carregar o motor que tira o fundo. Confira a conexão, ou tente com outro navegador.');
  }
  const ort = await import('onnxruntime-web/wasm');
  onProgress(0.62, 'Lendo a foto…');
  const bmp = await createImageBitmap(foto);
  const { width: W, height: H } = bmp;
  const peq = new OffscreenCanvas(LADO, LADO).getContext('2d', { willReadFrequently: true })!;
  peq.imageSmoothingQuality = 'high';
  peq.drawImage(bmp, 0, 0, LADO, LADO);
  const px = peq.getImageData(0, 0, LADO, LADO).data, n = LADO * LADO;
  const entrada = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) entrada[k * n + i] = (px[4 * i + k] - 128) / 256;
  onProgress(0.7, 'Procurando a pessoa ou o objeto (pode levar alguns segundos)…');
  const saida = (await s.run({ input: new ort.Tensor('float32', entrada, [1, 3, LADO, LADO]) })).output.data as Float32Array;
  onProgress(0.9, 'Recortando…');
  // A máscara (1024x1024) é esticada até o tamanho da foto pelo próprio Canvas (suave) e vira a transparência.
  const m = new OffscreenCanvas(LADO, LADO).getContext('2d')!;
  const mi = m.createImageData(LADO, LADO);
  for (let i = 0; i < n; i++) { const v = Math.max(0, Math.min(255, saida[i] * 255)); mi.data[4 * i] = mi.data[4 * i + 1] = mi.data[4 * i + 2] = v; mi.data[4 * i + 3] = 255; }
  m.putImageData(mi, 0, 0);
  const g = new OffscreenCanvas(W, H), gx = g.getContext('2d', { willReadFrequently: true })!;
  gx.imageSmoothingQuality = 'high';
  gx.drawImage(m.canvas, 0, 0, W, H);
  const mascara = gx.getImageData(0, 0, W, H).data;
  gx.clearRect(0, 0, W, H);
  gx.drawImage(bmp, 0, 0); bmp.close();
  const img = gx.getImageData(0, 0, W, H);
  for (let i = 0; i < W * H; i++) img.data[4 * i + 3] = mascara[4 * i];
  gx.putImageData(img, 0, 0);
  return g.convertToBlob({ type: 'image/png' });
}
