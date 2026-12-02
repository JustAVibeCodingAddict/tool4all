import { gerarPix } from '../lib/pix';
import { qrArquivos } from '../lib/doc-qr';

export async function run(
  input: File[] | Record<string, unknown>,
  _options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const o = input as Record<string, unknown>;
  onProgress(0.2, 'Montando o código do Pix…');
  const codigo = gerarPix({
    chave: String(o.chave ?? ''), nome: String(o.nome ?? ''), cidade: String(o.cidade ?? ''),
    valor: Number(o.valor) || undefined, txid: String(o.txid ?? ''),
  });
  onProgress(0.6, 'Desenhando o QR code…');
  const [png] = await qrArquivos(codigo, 'pix_qrcode');
  onProgress(1, 'Pronto!');
  return [{ name: 'pix_copia_e_cola.txt', blob: new Blob([codigo], { type: 'text/plain' }) }, png];
}
