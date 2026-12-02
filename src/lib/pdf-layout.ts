// Reconstrói linhas, parágrafos e tabelas a partir do texto com posição do pdf.js (sem depender dele).
export type Item = { str: string; x: number; y: number; w: number; size: number; bold?: boolean; italic?: boolean };
export type Linha = { y: number; size: number; itens: Item[] };
export type Paragrafo = { itens: Item[]; titulo: 0 | 1 | 2 };

/** Agrupa itens com y parecido em linhas, de cima para baixo e da esquerda para a direita. */
export function agruparLinhas(itens: Item[]): Linha[] {
  const sorted = itens.filter((i) => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x);
  const linhas: Linha[] = [];
  for (const it of sorted) {
    const l = linhas.find((l) => Math.abs(l.y - it.y) <= Math.min(l.size, it.size) * 0.4);
    if (l) { l.itens.push(it); l.size = Math.max(l.size, it.size); } else linhas.push({ y: it.y, size: it.size, itens: [it] });
  }
  for (const l of linhas) l.itens.sort((a, b) => a.x - b.x);
  return linhas.sort((a, b) => b.y - a.y);
}

/** Tamanho de letra mais comum (pelo número de caracteres). */
export function tamanhoCorpo(linhas: Linha[]): number {
  const m = new Map<number, number>();
  for (const l of linhas) for (const i of l.itens) { const s = Math.round(i.size); m.set(s, (m.get(s) ?? 0) + i.str.length); }
  return [...m].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 12;
}

/** Junta linhas seguidas no mesmo parágrafo; quebra quando o espaço vertical é maior; título pelo tamanho da letra. */
export function agruparParagrafos(linhas: Linha[], corpo: number): Paragrafo[] {
  const out: Paragrafo[] = [];
  let ant: Linha | undefined;
  for (const l of linhas) {
    const titulo = l.size >= corpo * 1.5 ? 1 : l.size >= corpo * 1.2 ? 2 : 0;
    const p = out[out.length - 1];
    const junta = p && ant && p.titulo === titulo && ant.y - l.y <= Math.max(l.size, ant.size) * 1.6;
    if (junta) p.itens.push({ ...l.itens[0], str: ' ' + l.itens[0].str }, ...l.itens.slice(1));
    else out.push({ itens: [...l.itens], titulo });
    ant = l;
  }
  return out;
}

/** Divide uma linha em células: um espaço horizontal grande separa colunas. */
function celulas(l: Linha): { x: number; texto: string }[] {
  const out: { x: number; texto: string; fim: number }[] = [];
  for (const i of l.itens) {
    const c = out[out.length - 1];
    if (c && i.x - c.fim <= l.size * 1.0) { c.texto += (i.x - c.fim > l.size * 0.1 && !c.texto.endsWith(' ') ? ' ' : '') + i.str; c.fim = i.x + i.w; }
    else out.push({ x: i.x, texto: i.str, fim: i.x + i.w });
  }
  return out.map((c) => ({ x: c.x, texto: c.texto.trim() }));
}

/** Linhas viram uma grade: colunas = posições x que se repetem (±1 letra). */
export function montarGrade(linhas: Linha[]): string[][] {
  const cels = linhas.map((l) => ({ l, c: celulas(l) }));
  const cols: number[] = [];
  for (const { l, c } of cels) if (c.length > 1) for (const { x } of c) if (!cols.some((k) => Math.abs(k - x) <= l.size)) cols.push(x);
  cols.sort((a, b) => a - b);
  const col = (x: number, tol: number) => {
    let k = -1;
    for (let i = 0; i < cols.length; i++) if (cols[i] <= x + tol) k = i;
    return Math.max(k, 0);
  };
  return cels.map(({ l, c }) => {
    const row: string[] = Array(Math.max(cols.length, 1)).fill('');
    for (const { x, texto } of c) { const k = col(x, l.size); row[k] = row[k] ? row[k] + ' ' + texto : texto; }
    return row;
  });
}

/** "1.234,56" vira 1234.56; CPF, CEP, telefone e números com zero à esquerda continuam texto. */
export function numeroBR(t: string): number | undefined {
  const s = t.trim().replace(/^R\$\s*/, '');
  if (!/^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(s)) return undefined;
  if (/^-?0\d/.test(s)) return undefined; // 007, 012.345 (zero à esquerda = código)
  return Number(s.replace(/\./g, '').replace(',', '.'));
}

/** Lê o texto de uma página do pdf.js como Itens (y de baixo para cima, como no PDF). */
export function itensDaPagina(
  items: unknown[],
  ehNegrito: (fonte: string) => boolean,
  ehItalico: (fonte: string) => boolean,
): Item[] {
  const out: Item[] = [];
  for (const raw of items) {
    const it = raw as { str?: string; transform?: number[]; width?: number; fontName?: string };
    if (typeof it.str !== 'string' || !it.transform) continue;
    const f = it.fontName ?? '';
    out.push({ str: it.str, x: it.transform[4], y: it.transform[5], w: it.width ?? 0, size: Math.hypot(it.transform[2], it.transform[3]) || 12, bold: ehNegrito(f), italic: ehItalico(f) });
  }
  return out;
}
