import { abrirPdf, pdfBlob, semExt, telaParaPdf, type Progresso, type Saida } from '../lib/pdf-util';

/**
 * input: { file, assinatura: PNG (Blob), pagina (de 1), x, y: centro da assinatura em % da página como se vê na tela
 * (0 = esquerda/topo), largura: % da largura da página }.
 */
export async function run(input: unknown, _o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const a = input as { file: File; assinatura: Blob; pagina: number; x: number; y: number; largura: number };
  const { degrees } = await import('pdf-lib');
  const doc = await abrirPdf(a.file);
  if (!(a.pagina >= 1 && a.pagina <= doc.getPageCount())) throw new Error(`Escolha uma página entre 1 e ${doc.getPageCount()}.`);
  onProgress(0.3, 'Colocando a assinatura…');
  const img = await doc.embedPng(new Uint8Array(await a.assinatura.arrayBuffer()));
  const page = doc.getPage(a.pagina - 1);
  const { width: W, height: H } = page.getSize();
  const rot = page.getRotation().angle;
  const [dw, dh] = rot % 180 ? [H, W] : [W, H]; // tamanho como se vê na tela
  const w = (dw * a.largura) / 100;
  const h = (w * img.height) / img.width;
  const u = Math.min(Math.max((dw * a.x) / 100 - w / 2, 0), dw - w);
  const v = Math.min(Math.max((dh * a.y) / 100 - h / 2, 0), dh - h);
  const { x, y } = telaParaPdf(u, v + h, W, H, rot); // canto de baixo à esquerda da assinatura, como se vê
  page.drawImage(img, { x, y, width: w, height: h, rotate: degrees(rot) });
  onProgress(0.9, 'Salvando…');
  const bytes = await doc.save();
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(a.file.name)}_assinado.pdf`, blob: pdfBlob(bytes) }];
}
