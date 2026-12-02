// Copia os motores (wasm, modelos, dados) de node_modules para public/motores/<pacote>@<versão>/ antes do build.
// Ficam fora do git (.gitignore) e são servidos pelo próprio site (CSP connect-src 'self').
// No código: import { version } from '<pacote>/package.json' e use `/motores/<pacote>@${version}/<arquivo>`.
// Construtor pede a sua linha num commit "PEDIDO motores: ..."; só o coordenador mantém este arquivo.
import { cpSync, rmSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// @imgly/background-removal-data: só o modelo "small" e o wasm do onnxruntime (CPU), em pedaços com nome de hash.
const imglyUsados = (() => {
  const r = JSON.parse(readFileSync('node_modules/@imgly/background-removal-data/dist/resources.json', 'utf8'));
  const chaves = ['/models/small', '/onnxruntime-web/ort-wasm-simd-threaded.wasm'];
  return new Set(['resources.json', ...chaves.flatMap((k) => r[k].chunks.map((c) => c.hash))]);
})();

const motores = [
  { pkg: '@imgly/background-removal-data', from: 'dist', filter: (c) => statSync(c).isDirectory() || imglyUsados.has(c.split(/[\\/]/).pop()) },
  // Só o .mjs de carga do onnxruntime (o imgly não traz neste formato): o CSP não deixa importar de blob:, então são servidos direto.
  { pkg: 'onnxruntime-web', from: 'dist', filter: (c) => /dist$|ort-wasm-simd-threaded\.mjs$/.test(c) },
  // { pkg: 'nome-do-pacote', from: 'pasta/dentro/do/pacote', filter: (caminho) => true },
];

const LIMITE = 25 * 1024 * 1024; // máximo por arquivo no Cloudflare (plano grátis)
rmSync('public/motores', { recursive: true, force: true });
for (const { pkg, from = '', filter } of motores) {
  const { version } = JSON.parse(readFileSync(`node_modules/${pkg}/package.json`, 'utf8'));
  cpSync(join('node_modules', pkg, from), `public/motores/${pkg}@${version}`, { recursive: true, filter });
}
const grandes = [];
const varrer = (d) => { try { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? varrer(p) : statSync(p).size > LIMITE && grandes.push(p); } } catch {} };
varrer('public/motores');
if (grandes.length) { console.error('Arquivo maior que 25 MiB (o Cloudflare recusa):', grandes); process.exit(1); }
