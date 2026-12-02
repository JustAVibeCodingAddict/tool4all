// Currículo em PDF (pdf-lib). Três modelos sobre o mesmo fluxo de texto, com quebra de página.
import { quebrar, seguro } from './doc-pdf';

export interface Curriculo {
  modelo: 'classico' | 'moderno' | 'sobrio';
  nome: string; cargo: string; telefone: string; email: string; cidade: string; link: string;
  resumo: string; habilidades: string;
  experiencias: { empresa: string; cargo: string; periodo: string; descricao: string }[];
  formacoes: { curso: string; instituicao: string; periodo: string }[];
}

export const vazio = (): Curriculo => ({
  modelo: 'classico', nome: '', cargo: '', telefone: '', email: '', cidade: '', link: '', resumo: '', habilidades: '',
  experiencias: [{ empresa: '', cargo: '', periodo: '', descricao: '' }], formacoes: [{ curso: '', instituicao: '', periodo: '' }],
});

const estilos = {
  classico: { fonte: 'Helvetica', cor: [0.1, 0.1, 0.1], titulo: [0.1, 0.1, 0.1], faixa: false, centro: false },
  moderno: { fonte: 'Helvetica', cor: [0.12, 0.12, 0.12], titulo: [0.07, 0.35, 0.45], faixa: true, centro: false },
  sobrio: { fonte: 'Times', cor: [0.15, 0.15, 0.15], titulo: [0.3, 0.3, 0.3], faixa: false, centro: true },
} as const;

export async function gerarCurriculo(c: Curriculo): Promise<Uint8Array> {
  if (!c.nome.trim()) throw new Error('Digite seu nome para gerar o currículo.');
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const st = estilos[c.modelo] ?? estilos.classico;
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Currículo - ${seguro(c.nome)}`); pdf.setCreator('Arquivo Livre');
  const times = st.fonte === 'Times';
  const reg = await pdf.embedFont(times ? StandardFonts.TimesRoman : StandardFonts.Helvetica);
  const neg = await pdf.embedFont(times ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);
  const cor = rgb(...(st.cor as unknown as [number, number, number]));
  const corT = rgb(...(st.titulo as unknown as [number, number, number]));
  const M = 50, W = 495;
  let page = pdf.addPage([595, 842]);
  let y = 842 - M;

  const abre = (h: number) => { if (y - h < M) { page = pdf.addPage([595, 842]); y = 842 - M; } };
  const texto = (t: string, o: { font?: typeof reg; size?: number; color?: ReturnType<typeof rgb>; gap?: number; center?: boolean } = {}) => {
    const { font = reg, size = 11, color = cor, gap = 3, center = false } = o;
    for (const l of quebrar(font, size, t, W)) {
      abre(size + gap);
      const x = center ? M + (W - font.widthOfTextAtSize(l, size)) / 2 : M;
      page.drawText(l, { x, y: y - size, size, font, color });
      y -= size + gap;
    }
  };
  const secao = (titulo: string) => {
    abre(50); y -= 12;
    texto(titulo.toUpperCase(), { font: neg, size: 12, color: corT, gap: 2, center: st.centro });
    page.drawLine({ start: { x: M, y: y - 1 }, end: { x: M + W, y: y - 1 }, thickness: 0.8, color: corT });
    y -= 8;
  };

  // Cabeçalho
  const contato = [c.telefone, c.email, c.cidade, c.link].map((x) => x.trim()).filter(Boolean).join('  |  ');
  if (st.faixa) {
    page.drawRectangle({ x: 0, y: 842 - 120, width: 595, height: 120, color: corT });
    page.drawText(seguro(c.nome.trim()), { x: M, y: 842 - 65, size: 26, font: neg, color: rgb(1, 1, 1) });
    if (c.cargo.trim()) page.drawText(seguro(c.cargo.trim()), { x: M, y: 842 - 88, size: 13, font: reg, color: rgb(1, 1, 1) });
    y = 842 - 120 - 14;
    if (contato) texto(contato, { size: 10 });
  } else {
    texto(c.nome.trim(), { font: neg, size: 26, gap: 6, center: st.centro });
    if (c.cargo.trim()) texto(c.cargo.trim(), { size: 14, color: corT, gap: 5, center: st.centro });
    if (contato) texto(contato, { size: 10, center: st.centro });
  }

  if (c.resumo.trim()) { secao('Resumo'); texto(c.resumo.trim()); }
  const exps = c.experiencias.filter((e) => e.empresa.trim() || e.cargo.trim());
  if (exps.length) {
    secao('Experiência profissional');
    for (const e of exps) {
      texto([e.cargo, e.empresa].map((x) => x.trim()).filter(Boolean).join(' - '), { font: neg, gap: 2 });
      if (e.periodo.trim()) texto(e.periodo.trim(), { size: 10, color: corT, gap: 2 });
      if (e.descricao.trim()) texto(e.descricao.trim(), { gap: 3 });
      y -= 6;
    }
  }
  const forms = c.formacoes.filter((f) => f.curso.trim() || f.instituicao.trim());
  if (forms.length) {
    secao('Formação');
    for (const f of forms) {
      texto([f.curso, f.instituicao].map((x) => x.trim()).filter(Boolean).join(' - '), { font: neg, gap: 2 });
      if (f.periodo.trim()) texto(f.periodo.trim(), { size: 10, color: corT, gap: 2 });
      y -= 6;
    }
  }
  const hab = c.habilidades.split('\n').map((x) => x.trim()).filter(Boolean);
  if (hab.length) { secao('Habilidades e idiomas'); for (const h of hab) texto(`- ${h}`); }

  return pdf.save();
}
