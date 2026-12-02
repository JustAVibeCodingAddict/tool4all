// LibreOffice WASM (@bentopdf/libreoffice-wasm) num Web Worker. Carrega uma vez por página e é reaproveitado.
// Protocolo do worker: manda {type:'loaded'}; recebemos 'init' → {type:'ready'}; 'convert' → {type:'result', data}.
import { baixarPartes } from './motor-partes';

export type Progresso = (fraction: number, label: string) => void;
const MB_TOTAL = 75; // soffice.wasm.gz + soffice.data.gz
const MSG_MEMORIA = 'Este aparelho ficou sem memória. Tente num computador.';

let motor: Promise<Worker> | undefined;
let contador = 0;

async function iniciar(onProgress: Progresso): Promise<Worker> {
  if (!self.crossOriginIsolated) throw new Error('Este navegador não liberou o modo necessário para converter Office. Tente com o Chrome, Edge ou Firefox atualizado.');
  const { version } = (await import('@bentopdf/libreoffice-wasm/package.json')).default;
  const base = `/motores/bentopdf-libreoffice-wasm-${version}`;
  let baixado = 0;
  const mostrar = (n: number) => { baixado += n; onProgress(Math.min(0.6, (baixado / (MB_TOTAL * 1048576)) * 0.6), `Baixando o motor: ${Math.min(MB_TOTAL, Math.round(baixado / 1048576))} de ${MB_TOTAL} MB (só na primeira vez)…`); };
  const [wasm, data] = await Promise.all([baixarPartes(`${base}/soffice.wasm.gz`, mostrar), baixarPartes(`${base}/soffice.data.gz`, mostrar)]);
  onProgress(0.6, 'Preparando o motor…');
  const url = (b: Uint8Array, tipo: string) => URL.createObjectURL(new Blob([b as BlobPart], { type: tipo }));
  const wasmUrl = url(wasm, 'application/wasm'), dataUrl = url(data, 'application/octet-stream');
  const abrir = () => new Promise<Worker>((ok, erro) => {
    const w = new Worker(`${base}/browser.worker.global.js`);
    // Celular fraco pode nunca terminar de abrir o motor: sem isto a tela ficaria "carregando" para sempre.
    const limite = setTimeout(() => { w.terminate(); erro(new Error(MSG_MEMORIA)); }, 120_000);
    w.onerror = () => { clearTimeout(limite); erro(new Error('Não consegui iniciar o motor de Office.')); };
    w.onmessage = ({ data: m }) => {
      if (m.type === 'loaded') w.postMessage({ type: 'init', id: 'init', sofficeJs: `${location.origin}${base}/soffice.js`, sofficeWasm: wasmUrl, sofficeData: dataUrl, sofficeWorkerJs: `${location.origin}${base}/soffice.worker.js` });
      else if (m.type === 'ready') { clearTimeout(limite); ok(w); }
      else if (m.type === 'error') { clearTimeout(limite); erro(new Error(traduzir(m.error))); }
    };
  });
  // O motor às vezes trava na 1ª conversão logo depois de abrir (as threads internas não ficam prontas). Uma conversão mínima
  // de aquecimento detecta isso em poucos segundos; se travar, descartamos o worker e abrimos outro.
  for (let tentativa = 1; ; tentativa++) {
    onProgress(0.62, 'Preparando o motor…');
    const w = await abrir();
    const ok = await Promise.race([converter(w, new TextEncoder().encode('.'), 'txt').then(() => true, () => true), new Promise<boolean>((r) => setTimeout(() => r(false), 20_000))]);
    if (ok) return w;
    w.terminate();
    if (tentativa >= 5) throw new Error(MSG_MEMORIA);
  }
}

function converter(w: Worker, bytes: Uint8Array, ext: string, onProgresso?: (percent: number) => void): Promise<Uint8Array> {
  const id = `c${++contador}`;
  return new Promise<Uint8Array>((ok, erro) => {
    w.onerror = () => { motor = undefined; erro(new Error(MSG_MEMORIA)); };
    w.onmessage = ({ data: m }) => {
      if (m.id !== id) return;
      if (m.type === 'progress') onProgresso?.(m.progress.percent);
      else if (m.type === 'result') ok(m.data);
      else if (m.type === 'error') erro(new Error(traduzir(m.error)));
    };
    w.postMessage({ type: 'convert', id, inputData: bytes, inputExt: ext, outputFormat: 'pdf' });
  });
}

function traduzir(e: unknown): string {
  const t = String(e);
  if (/password|encrypt|senha/i.test(t)) return 'Este documento tem senha. Tire a senha no Word, Excel ou PowerPoint e tente de novo.';
  if (/memory|alloc|RangeError|abort/i.test(t)) return MSG_MEMORIA;
  return 'Não consegui abrir este documento. Ele pode estar danificado ou ser de um tipo que não conheço.';
}

export async function paraPdf(arquivo: File, onProgress: Progresso): Promise<Uint8Array> {
  const ext = /\.([a-z0-9]+)$/i.exec(arquivo.name)?.[1].toLowerCase() ?? 'docx';
  const bytes = new Uint8Array(await arquivo.arrayBuffer());
  motor ??= iniciar(onProgress).catch((e) => { motor = undefined; throw e instanceof Error && e.message ? e : new Error(MSG_MEMORIA); });
  const w = await motor;
  onProgress(0.7, 'Abrindo o documento…');
  let limite = 0;
  const demorou = new Promise<never>((_, erro) => { limite = self.setTimeout(() => { w.terminate(); motor = undefined; erro(new Error('A conversão demorou demais e foi parada. Tente de novo; se continuar, tente num computador.')); }, 300_000); });
  try {
    return await Promise.race([converter(w, bytes, ext, (p) => onProgress(0.7 + 0.28 * (p / 100), p >= 40 ? 'Gerando o PDF…' : 'Abrindo o documento…')), demorou]);
  } finally { clearTimeout(limite); }
}
