// Ajudantes das ferramentas de PDF (rodam no worker e na tela).
import type { PDFDocument, PDFFont } from 'pdf-lib';

export type Saida = { name: string; blob: Blob }[];
export type Progresso = (fraction: number, label: string) => void;

export const MSG_SENHA = 'Este PDF tem senha. Tire a senha primeiro (ferramenta “Tirar senha do PDF”, em breve).';
export const MSG_ABRIR = 'Não consegui abrir este PDF. Ele pode estar danificado; tente com outro arquivo.';

/** Nome do arquivo sem a extensão. */
export const semExt = (nome: string) => nome.replace(/\.[^.]*$/, '') || 'documento';

export const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });

export async function abrirPdf(file: File): Promise<PDFDocument> {
  const { PDFDocument } = await import('pdf-lib');
  try {
    return await PDFDocument.load(await file.arrayBuffer());
  } catch (e) {
    if (e instanceof Error && /encrypt/i.test(`${e.name} ${e.message}`)) throw new Error(MSG_SENHA);
    throw new Error(MSG_ABRIR);
  }
}

/** "1-3, 5" → [0,1,2,4] (posições a partir de 0, na ordem digitada). */
export function lerPaginas(texto: string, total: number): number[] {
  const out: number[] = [];
  for (const parte of texto.split(/[,;]/).map((p) => p.trim()).filter(Boolean)) {
    const m = /^(\d+)\s*(?:-\s*(\d+))?$/.exec(parte);
    if (!m) throw new Error(`Não entendi “${parte}”. Escreva assim: 1-3, 5`);
    const a = Number(m[1]), b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < 1 || a > total || b > total) throw new Error(`Este PDF tem ${total} página${total > 1 ? 's' : ''}. “${parte}” está fora disso.`);
    if (a > b) throw new Error(`“${parte}” está ao contrário. Escreva do menor para o maior, por exemplo ${b}-${a}.`);
    for (let i = a; i <= b; i++) out.push(i - 1);
  }
  if (!out.length) throw new Error('Escreva quais páginas você quer, por exemplo: 1-3, 5');
  return out;
}

/** Troca o que a fonte padrão do PDF não tem (emoji etc.) por "?" para nunca quebrar. */
export function textoSeguro(font: PDFFont, texto: string): string {
  const ok = new Set(font.getCharacterSet());
  return [...texto.replace(/\t/g, '    ')]
    .map((c) => (c === '\n' || ok.has(c.codePointAt(0)!) ? c : c === ' ' ? ' ' : '?')).join('');
}

export async function zipar(arquivos: Saida): Promise<Blob> {
  const { zipSync } = await import('fflate');
  const dados: Record<string, Uint8Array> = {};
  for (const a of arquivos) dados[a.name] = new Uint8Array(await a.blob.arrayBuffer());
  return new Blob([zipSync(dados, { level: 0 }) as BlobPart], { type: 'application/zip' });
}

/** Ponto da página como se vê na tela (u→direita, v→baixo, em pontos) → coordenada interna do PDF, respeitando /Rotate. */
export function telaParaPdf(u: number, v: number, W: number, H: number, rot: number): { x: number; y: number } {
  switch (((rot % 360) + 360) % 360) {
    case 90: return { x: v, y: u };
    case 180: return { x: W - u, y: v };
    case 270: return { x: W - v, y: H - u };
    default: return { x: u, y: H - v };
  }
}
