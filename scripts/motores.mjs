// Copia os motores (wasm, modelos, dados) de node_modules para public/motores/<pacote>-<versão>/ antes do build.
// Ficam fora do git (.gitignore) e são servidos pelo próprio site (CSP connect-src 'self').
// No código: import { version } from '<pacote>/package.json' e use `/motores/<pacote sem @, com / trocada por ->-${version}/<arquivo>`
// (ex.: @jspawn/ghostscript-wasm 0.0.2 → /motores/jspawn-ghostscript-wasm-0.0.2/).
// Construtor pede a sua linha num commit "PEDIDO motores: ..."; só o coordenador mantém este arquivo.
import { cpSync, rmSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

// @imgly/background-removal-data: só o modelo "small", em pedaços com nome de hash.
const imglyUsados = (() => {
  const r = JSON.parse(readFileSync('node_modules/@imgly/background-removal-data/dist/resources.json', 'utf8'));
  const chaves = ['/models/small'];
  return new Set(['resources.json', ...chaves.flatMap((k) => r[k].chunks.map((c) => c.hash))]);
})();

const motores = [
  // libarchive.js: só o worker e o wasm (precisam ficar na mesma pasta)
  { pkg: 'libarchive.js', from: 'dist', filter: (c) => !/\.(mjs|d\.ts)$/.test(c) && !/dist[\\/](build|libarchive\.js)$/.test(c) },
  { pkg: '@imgly/background-removal-data', from: 'dist', filter: (c) => statSync(c).isDirectory() || imglyUsados.has(c.split(/[\\/]/).pop()) },
  // O .mjs e o .wasm do onnxruntime na versão que o motor espera (os do pacote de dados são de outra versão e quebram; o CSP também não deixa importar .mjs de blob:).
  { pkg: 'onnxruntime-web', from: 'dist', filter: (c) => /dist$|ort-wasm-simd-threaded\.(mjs|wasm)$/.test(c) },
  // { pkg: 'nome-do-pacote', from: 'pasta/dentro/do/pacote', filter: (caminho) => true },
  // PDF (Fase 2): só os arquivos que o navegador realmente baixa.
  { pkg: '@jspawn/ghostscript-wasm', filter: (p) => statSync(p).isDirectory() || p.endsWith('gs.wasm') },
  { pkg: '@neslinesli93/qpdf-wasm', from: 'dist', filter: (p) => statSync(p).isDirectory() || p.endsWith('.wasm') },
  { pkg: 'tesseract.js', from: 'dist', filter: (p) => statSync(p).isDirectory() || p.endsWith('worker.min.js') },
  { pkg: 'tesseract.js-core', filter: (p) => statSync(p).isDirectory() || p.endsWith('-lstm.wasm.js') },
  { pkg: '@tesseract.js-data/por', from: '4.0.0_best_int' },
];

const nomePasta = (pkg) => pkg.replace(/^@/, '').replaceAll('/', '-'); // @a/b → a-b
const LIMITE = 25 * 1024 * 1024; // máximo por arquivo no Cloudflare (plano grátis)
const pasta = process.argv[2] === '--checar' ? process.argv[3] : null; // `--checar dist`: só confere tamanhos, depois do build
if (!pasta) rmSync('public/motores', { recursive: true, force: true });
for (const { pkg, from = '', filter } of pasta ? [] : motores) {
  const { version } = JSON.parse(readFileSync(`node_modules/${pkg}/package.json`, 'utf8'));
  // Sem '@' nem '/' no nome da pasta: o Cloudflare entra em redirecionamento sem fim com '@' no caminho.
  cpSync(join('node_modules', pkg, from), `public/motores/${nomePasta(pkg)}-${version}`, { recursive: true, filter });
}
const grandes = [];
const varrer = (d) => { try { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? varrer(p) : (statSync(p).size > LIMITE || /[@%]/.test(p.slice(pasta?.length ?? 0))) && grandes.push(p); } } catch {} };
varrer(pasta ?? 'public/motores');
if (grandes.length) { console.error('Arquivo maior que 25 MiB (o Cloudflare recusa) ou com @/% no caminho (o Cloudflare redireciona sem fim):', grandes); process.exit(1); }
