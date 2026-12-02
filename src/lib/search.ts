// Busca e "solte um arquivo" — sem biblioteca (62 itens). Roda no navegador; nada sai do aparelho.
import type { Tool } from '../data/tools.ts';

const STOP = new Set(['a', 'o', 'as', 'os', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas', 'um', 'uma', 'para', 'pra', 'pro', 'com', 'e', 'que', 'meu', 'minha', 'eu', 'quero', 'como', 'por', 'favor', 'fazer', 'online', 'gratis']);

export const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const tokens = (q: string) =>
  normalize(q).split(' ').filter((w) => w && !STOP.has(w)).map((w) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w));

/** Ferramentas que combinam com o texto, da mais provável para a menos. */
export function searchTools(query: string, list: Tool[]): Tool[] {
  const q = tokens(query);
  if (!q.length) return [];
  const phrase = q.join(' ');
  const scored = list.map((tool, i) => {
    const syn = tool.synonyms.map(normalize);
    const nameWords = normalize(tool.name).split(' ');
    const words = normalize([tool.name, tool.title, tool.description, tool.chip, ...syn].join(' ')).split(' ');
    let score = 0;
    let hits = 0;
    if (syn.some((s) => s === phrase)) score += 20;
    else if (syn.some((s) => s.includes(phrase) || (s.length > 2 && phrase.includes(s)))) score += 8;
    for (const w of q) {
      const inName = nameWords.some((n) => n.startsWith(w));
      const inAny = inName || words.some((n) => n.startsWith(w));
      if (inAny) hits++;
      if (inName) score += 4;
      if (syn.some((s) => s.split(' ').includes(w))) score += 3;
      else if (inAny) score += 1;
    }
    return { tool, i, score, hits };
  });
  const all = scored.filter((s) => s.hits === q.length);
  // Se nenhuma combina com todas as palavras, mostra as que combinam com alguma.
  const pool = all.length ? all : scored.filter((s) => s.hits > 0);
  return pool
    .sort((a, b) => b.score - a.score || Number(b.tool.ready) - Number(a.tool.ready) || a.i - b.i)
    .map((s) => s.tool);
}

/** Ferramentas que aceitam o arquivo (pela extensão e pelo tipo), prontas primeiro. */
export function toolsForFile(file: { name: string; type: string }, list: Tool[]): Tool[] {
  const dot = file.name.lastIndexOf('.');
  const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : '';
  const mime = file.type.toLowerCase();
  const accepts = (a: string) =>
    a.startsWith('.') ? a === ext : a.endsWith('/*') ? mime.startsWith(a.slice(0, -1)) : a === mime;
  return list
    .map((tool, i) => ({ tool, i, any: tool.accept.length === 0 }))
    .filter(({ tool, any }) => (tool.input === 'file' || tool.input === 'files') && (any || tool.accept.some(accepts)))
    // "aceita qualquer arquivo" (ex.: criar ZIP) vai para o fim
    .sort((a, b) => Number(a.any) - Number(b.any) || Number(b.tool.ready) - Number(a.tool.ready) || a.tool.phase - b.tool.phase || a.i - b.i)
    .map((x) => x.tool);
}
