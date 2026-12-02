import { abrirPdf, pdfBlob, semExt, textoSeguro, type Progresso, type Saida } from '../lib/pdf-util';

export type Campo = { nome: string; tipo: 'texto' | 'caixa' | 'escolha'; valor: string | boolean; opcoes?: string[] };

/** Lista os campos que dá para preencher (botões e assinaturas digitais ficam de fora). */
export async function listarCampos(file: File): Promise<Campo[]> {
  const { PDFCheckBox, PDFTextField, PDFDropdown, PDFRadioGroup, PDFOptionList } = await import('pdf-lib');
  const out: Campo[] = [];
  for (const f of (await abrirPdf(file)).getForm().getFields()) {
    const nome = f.getName();
    if (f instanceof PDFTextField) out.push({ nome, tipo: 'texto', valor: f.getText() ?? '' });
    else if (f instanceof PDFCheckBox) out.push({ nome, tipo: 'caixa', valor: f.isChecked() });
    else if (f instanceof PDFDropdown || f instanceof PDFRadioGroup || f instanceof PDFOptionList) {
      const s = f.getSelected();
      out.push({ nome, tipo: 'escolha', valor: (Array.isArray(s) ? s[0] : s) ?? '', opcoes: f.getOptions() });
    }
  }
  return out;
}

/** input: { file, valores: { [nome do campo]: texto | marcado }, travar?: boolean } */
export async function run(input: unknown, _o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const { file, valores, travar } = input as { file: File; valores: Record<string, string | boolean>; travar?: boolean };
  const { StandardFonts, PDFCheckBox, PDFTextField, PDFDropdown, PDFRadioGroup, PDFOptionList } = await import('pdf-lib');
  const doc = await abrirPdf(file);
  const form = doc.getForm();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  onProgress(0.3, 'Preenchendo os campos…');
  for (const f of form.getFields()) {
    const v = valores[f.getName()];
    if (v === undefined) continue;
    if (f instanceof PDFTextField) f.setText(textoSeguro(font, String(v)));
    else if (f instanceof PDFCheckBox) v ? f.check() : f.uncheck();
    else if ((f instanceof PDFDropdown || f instanceof PDFRadioGroup || f instanceof PDFOptionList) && v) f.select(String(v));
  }
  form.updateFieldAppearances(font);
  if (travar) form.flatten();
  onProgress(0.9, 'Salvando…');
  const bytes = await doc.save();
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}_preenchido.pdf`, blob: pdfBlob(bytes) }];
}
