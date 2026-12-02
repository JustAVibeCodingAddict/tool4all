import { qpdf } from '../lib/pdf-motores';
import { pdfBlob, semExt, type Progresso, type Saida } from '../lib/pdf-util';

export async function run(input: unknown, o: Record<string, unknown>, onProgress: Progresso): Promise<Saida> {
  const [file] = input as File[];
  const senha = String(o.senha ?? '');
  if (!senha) throw new Error('Escreva a senha que você quer usar.');
  if (senha !== String(o.confirmar ?? '')) throw new Error('As duas senhas são diferentes. Escreva a mesma senha nos dois campos.');
  onProgress(0.2, 'Colocando a senha…');
  const dados = new Uint8Array(await file.arrayBuffer());
  const r = await qpdf(['--encrypt', `--user-password=${senha}`, `--owner-password=${senha}`, '--bits=256', '--', '@in', '@out'], dados, true); // forma com '=': senha que começa com '-' não vira opção do qpdf
  if (!r.bytes) throw new Error(/password/i.test(r.erro)
    ? 'Este PDF já tem senha. Tire a senha primeiro (ferramenta “Tirar senha do PDF”).'
    : 'Não consegui abrir este PDF. Ele pode estar danificado; tente com outro arquivo.');
  onProgress(1, 'Pronto!');
  return [{ name: `${semExt(file.name)}_com_senha.pdf`, blob: pdfBlob(r.bytes) }];
}
