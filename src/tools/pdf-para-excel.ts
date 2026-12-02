// PDF → XLSX: linhas = y parecidos, colunas = x alinhados; números no formato brasileiro viram número.
import { agruparLinhas, montarGrade, numeroBR } from '../lib/pdf-layout';
import { lerPaginas } from '../lib/pdf-texto';
import { semExt, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(input: unknown, options: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const paginas = await lerPaginas(file, onProgress);
  onProgress(0.92, 'Montando a planilha…');
  const XLSX = await import('xlsx');
  const celula = (t: string) => { const n = numeroBR(t); return n === undefined ? t : n; };
  const grades = paginas.map((p) => montarGrade(agruparLinhas(p)).map((l) => l.map(celula)));
  const wb = XLSX.utils.book_new();
  if (options.abas === 'uma') XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(grades.flat()), 'PDF');
  else grades.forEach((g, n) => g.length && XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(g), `Página ${n + 1}`));
  const xlsx = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}.xlsx`, blob: new Blob([xlsx], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) }];
}
