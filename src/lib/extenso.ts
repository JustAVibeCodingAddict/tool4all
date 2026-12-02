// Valor em reais por extenso (até 999 trilhões). Ex.: 1234.5 -> "mil duzentos e trinta e quatro reais e cinquenta centavos".
const U = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const D = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const C = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];

function ate999(n: number): string {
  if (n === 100) return 'cem';
  const p: string[] = [];
  if (n >= 100) p.push(C[Math.floor(n / 100)]);
  const r = n % 100;
  if (r >= 20) p.push(D[Math.floor(r / 10)] + (r % 10 ? ` e ${U[r % 10]}` : ''));
  else if (r > 0) p.push(U[r]);
  return p.join(' e ');
}

// [singular, plural] de cada grupo de 3 dígitos, do menor para o maior.
const ESCALAS = [['', ''], ['mil', 'mil'], ['milhão', 'milhões'], ['bilhão', 'bilhões'], ['trilhão', 'trilhões']];

function inteiro(n: number): string {
  if (n === 0) return 'zero';
  const grupos: number[] = [];
  for (let x = n; x > 0; x = Math.floor(x / 1000)) grupos.push(x % 1000);
  const partes: { txt: string; g: number }[] = [];
  for (let i = grupos.length - 1; i >= 0; i--) {
    const g = grupos[i];
    if (!g) continue;
    const esc = ESCALAS[i][g === 1 ? 0 : 1];
    partes.push({ g, txt: i === 1 && g === 1 ? 'mil' : `${ate999(g)}${esc ? ` ${esc}` : ''}` });
  }
  // "e" antes do último grupo se ele for < 100 ou centena redonda: "mil e um", "um milhão e quinhentos".
  return partes.map((p, i) => (i > 0 && i === partes.length - 1 && (p.g < 100 || p.g % 100 === 0) ? `e ${p.txt}` : p.txt)).join(' ');
}

export function valorPorExtenso(valor: number): string {
  if (!Number.isFinite(valor) || valor < 0 || valor >= 1e15) throw new Error('Valor fora do que o recibo consegue escrever por extenso.');
  const cents = Math.round(valor * 100);
  const reais = Math.floor(cents / 100);
  const cent = cents % 100;
  const partes: string[] = [];
  if (reais > 0 || cent === 0) {
    // "de reais" quando termina em milhão/bilhão/trilhão redondo.
    const de = reais >= 1e6 && reais % 1e6 === 0 ? ' de' : '';
    partes.push(`${inteiro(reais)}${de} ${reais === 1 ? 'real' : 'reais'}`);
  }
  if (cent > 0) partes.push(`${inteiro(cent)} ${cent === 1 ? 'centavo' : 'centavos'}`);
  return partes.join(' e ');
}
