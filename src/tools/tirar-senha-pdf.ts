import { qpdf } from '../lib/pdf-motores';
import { pdfBlob, semExt, type Progresso, type Saida } from '../lib/pdf-util';

// Só abre com a senha que a pessoa informa; nunca tenta adivinhar.
export async function run(input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const senha = String(o.senha ?? '');
  if (!senha) throw new Error('Escreva a senha do PDF.');
  onProgress(0.2, 'Tirando a senha…');
  const dados = new Uint8Array(await file.arrayBuffer());
  if ((await qpdf(['--is-encrypted', '@in'], dados)).codigo !== 0) throw new Error('Este PDF não tem senha. Você já pode usá-lo do jeito que está.');
  const r = await qpdf([`--password=${senha}`, '--decrypt', '@in', '@out'], dados, true);
  if (!r.bytes) {
    throw new Error(/password/i.test(r.erro)
      ? 'Senha errada. Em boletos e faturas a senha costuma ser os primeiros dígitos do CPF.'
      : 'Não consegui abrir este PDF. Ele pode estar danificado; tente com outro arquivo.');
  }
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}_sem_senha.pdf`, blob: pdfBlob(r.bytes) }];
}
