// PDF → DOCX: texto lido com pdf.js, parágrafos reconstruídos pela posição. Não leva imagens nem tabelas desenhadas.
import { agruparLinhas, agruparParagrafos, tamanhoCorpo, type Item } from '../lib/pdf-layout';
import { lerPaginas } from '../lib/pdf-texto';
import { semExt, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(input: unknown, _o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const paginas = await lerPaginas(file, onProgress);
  onProgress(0.92, 'Montando o arquivo do Word…');
  const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import('docx');
  const corpo = tamanhoCorpo(agruparLinhas(paginas.flat()));
  const filhos: InstanceType<typeof Paragraph>[] = [];
  paginas.forEach((itens, n) => {
    let primeiro = n > 0; // uma quebra de página por página do PDF
    for (const p of agruparParagrafos(agruparLinhas(itens), corpo)) {
      const runs: InstanceType<typeof TextRun>[] = [];
      let ant: Item | undefined;
      for (const i of p.itens) {
        const espaco = ant && i.y === ant.y && i.x - (ant.x + ant.w) > i.size * 0.1 && !ant.str.endsWith(' ') && !i.str.startsWith(' ') ? ' ' : '';
        runs.push(new TextRun({ text: espaco + i.str, bold: i.bold || undefined, italics: i.italic || undefined }));
        ant = i;
      }
      filhos.push(new Paragraph({ children: runs, heading: p.titulo === 1 ? HeadingLevel.HEADING_1 : p.titulo === 2 ? HeadingLevel.HEADING_2 : undefined, pageBreakBefore: primeiro || undefined, spacing: { after: 160 } }));
      primeiro = false;
    }
  });
  const blob = await Packer.toBlob(new Document({ sections: [{ children: filhos }] }));
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}.docx`, blob }];
}
