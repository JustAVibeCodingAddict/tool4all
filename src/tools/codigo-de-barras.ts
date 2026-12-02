// JsBarcode precisa de DOM (canvas/SVG): roda na tela (mainThread).
const regras: Record<string, [RegExp, string]> = {
  EAN13: [/^\d{12,13}$/, 'EAN-13: digite 12 números (o 13º é calculado) ou os 13 números.'],
  EAN8: [/^\d{7,8}$/, 'EAN-8: digite 7 números (o 8º é calculado) ou os 8 números.'],
  UPC: [/^\d{11,12}$/, 'UPC: digite 11 números (o 12º é calculado) ou os 12 números.'],
  CODE39: [/^[0-9A-Z .$/+%-]+$/i, 'Code 39 aceita letras sem acento, números, espaço e . $ / + % -'],
  ITF14: [/^\d{13,14}$/, 'ITF-14: digite 13 números (o 14º é calculado) ou os 14 números.'],
  CODE128: [/^[\x20-\x7e]+$/, 'Code 128 aceita letras sem acento, números e símbolos comuns.'],
};
// Dígito GS1: pesos 3,1,3,1… da direita para a esquerda (vale para EAN-13, EAN-8, UPC e ITF-14).
const digito = (base: string) =>
  (10 - (base.split('').reduce((s, c, i) => s + Number(c) * ((base.length - 1 - i) % 2 ? 1 : 3), 0) % 10)) % 10;

export async function run(
  input: File[] | Record<string, unknown>,
  _options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const o = input as Record<string, string>;
  const tipo = o.tipo in regras ? o.tipo : 'CODE128';
  let valor = (o.valor ?? '').trim();
  if (!valor) throw new Error('Digite o número ou texto do código de barras.');
  const [re, msg] = regras[tipo];
  if (!re.test(valor)) throw new Error(msg);
  // Completa o dígito verificador; se a pessoa digitou ele, confere.
  const alvo = { EAN13: 13, EAN8: 8, UPC: 12, ITF14: 14 }[tipo as 'EAN13'];
  if (alvo) {
    const base = valor.slice(0, alvo - 1);
    const dv = String(digito(base));
    if (valor.length === alvo && valor[alvo - 1] !== dv) throw new Error(`O último número está errado: para este código ele deveria ser ${dv}. Confira, ou apague o último número que o site calcula.`);
    valor = base + dv;
  }
  onProgress(0.3, 'Desenhando…');
  const JsBarcode = (await import('jsbarcode')).default;
  const opts = { format: tipo, displayValue: true, margin: 10, fontSize: 20, width: 3, height: 100, background: '#ffffff', lineColor: '#000000' };
  try {
    const canvas = document.createElement('canvas');
    JsBarcode(canvas, valor, opts);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svg, valor, opts);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const png = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('Não consegui criar a imagem.'))), 'image/png'));
    onProgress(1, 'Pronto!');
    return [
      { name: 'codigo_de_barras.png', blob: png },
      { name: 'codigo_de_barras.svg', blob: new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }) },
    ];
  } catch (e) {
    if (e instanceof Error && /[ãç]/.test(e.message)) throw e;
    throw new Error('Este valor não é aceito por esse tipo de código. Confira os números e o tipo escolhido.');
  }
}
