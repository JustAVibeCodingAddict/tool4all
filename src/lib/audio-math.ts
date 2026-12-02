// Contas puras do áudio (sem navegador), para testar em Node.

/** "1:05", "01:05,5", "65" ou "65.5" → segundos. Devolve NaN se não entender. */
export function parseTime(s: string): number {
  const t = String(s).trim().replace(',', '.');
  if (!/^\d+(\.\d+)?(:\d{1,2}(\.\d+)?){0,2}$/.test(t)) return NaN;
  return t.split(':').reduce((acc, p) => acc * 60 + Number(p), 0);
}

export function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(1).padStart(4, '0')}`;
}

/** Suaviza picos acima de 0,9 para nunca passar de 1 (não estoura). */
export function softLimit(x: number): number {
  const a = Math.abs(x);
  return a <= 0.9 ? x : Math.sign(x) * (0.9 + 0.1 * Math.tanh((a - 0.9) / 0.1));
}

/** Nome sem a extensão: "zap.ogg" → "zap". */
export const baseName = (n: string) => n.replace(/\.[^.]*$/, '');
