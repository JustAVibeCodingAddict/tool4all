// Planilha (XLSX/XLS/ODS) -> um CSV por aba; CSV -> XLSX.
function decodificar(b: ArrayBuffer): string {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); }
  catch { return new TextDecoder('windows-1252').decode(b); } // CSV antigo do Excel
}

export async function run(
  input: File[] | Record<string, unknown>,
  options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const file = (input as File[])[0];
  const base = file.name.replace(/\.[^.]*$/, '') || 'planilha';
  const sep = options.separador === ',' ? ',' : ';';
  onProgress(0.1, 'Carregando o conversor…');
  const XLSX = await import('xlsx');
  const buf = await file.arrayBuffer();
  const ehCsv = /\.(csv|txt)$/i.test(file.name) || file.type === 'text/csv';

  try {
    if (ehCsv) {
      onProgress(0.4, 'Lendo o CSV…');
      const texto = decodificar(buf).replace(/^﻿/, '');
      const linha1 = texto.split(/\r?\n/, 1)[0];
      const conta = (c: string) => linha1.split(c).length;
      const FS = [';', ',', '\t'].reduce((a, c) => (conta(c) > conta(a) ? c : a), ';'); // separador do arquivo
      const wb = XLSX.read(texto, { type: 'string', FS, raw: true }); // raw: mantém "007" e CPF com zero à esquerda
      const xlsx = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
      onProgress(1, 'Pronto!');
      return [{ name: `${base}.xlsx`, blob: new Blob([xlsx], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }) }];
    }
    onProgress(0.3, 'Lendo a planilha…');
    const wb = XLSX.read(buf, { type: 'array' });
    if (!wb.SheetNames.length) throw new Error('A planilha está vazia.');
    const out = wb.SheetNames.map((aba, i) => {
      onProgress(0.5 + (0.5 * i) / wb.SheetNames.length, `Convertendo a aba "${aba}"…`);
      const csv = XLSX.utils.sheet_to_csv(wb.Sheets[aba], { FS: sep });
      const nome = wb.SheetNames.length > 1 ? `${base}_${aba.replace(/[\\/:*?"<>|]/g, '_')}.csv` : `${base}.csv`;
      return { name: nome, blob: new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }) }; // BOM: o Excel abre os acentos certos
    });
    onProgress(1, 'Pronto!');
    return out;
  } catch (e) {
    if (e instanceof Error && /[ãçé]/.test(e.message)) throw e;
    throw new Error('Não consegui ler este arquivo. Confira se é uma planilha (XLSX, XLS, ODS) ou um CSV, e se não tem senha.');
  }
}
