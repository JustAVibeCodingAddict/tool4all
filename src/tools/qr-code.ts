import { qrArquivos } from '../lib/doc-qr';

const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1'); // Wi-Fi: escapa \ ; , : "
const vcard = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');

export async function run(
  input: File[] | Record<string, unknown>,
  _options: Record<string, unknown>,
  onProgress: (fraction: number, label: string) => void,
): Promise<{ name: string; blob: Blob }[]> {
  const o = input as Record<string, string>;
  const logo = (input as Record<string, unknown>).logo as File | undefined;
  const texto = (o.texto ?? '').trim();
  let conteudo: string;
  switch (o.tipo) {
    case 'wifi': {
      if (!o.rede?.trim()) throw new Error('Digite o nome da rede Wi-Fi.');
      if (o.seguranca !== 'nopass' && !o.senha) throw new Error('Digite a senha do Wi-Fi, ou escolha "Sem senha".');
      conteudo = o.seguranca === 'nopass' ? `WIFI:T:nopass;S:${esc(o.rede)};;` : `WIFI:T:${o.seguranca};S:${esc(o.rede)};P:${esc(o.senha)};;`;
      break;
    }
    case 'whatsapp': {
      let d = texto.replace(/\D/g, '');
      if (d.length === 10 || d.length === 11) d = `55${d}`; // sem o código do país: assume Brasil
      if (d.length < 12 || d.length > 15) throw new Error('Digite o número do WhatsApp com DDD. Exemplo: 11 91234-5678.');
      conteudo = `https://wa.me/${d}`;
      break;
    }
    case 'contato': {
      if (!o.nome?.trim()) throw new Error('Digite o nome do contato.');
      if (!o.telefone?.trim() && !o.email?.trim()) throw new Error('Digite o telefone ou o e-mail do contato.');
      conteudo = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${vcard(o.nome.trim())}`,
        o.telefone?.trim() && `TEL:${o.telefone.trim()}`, o.email?.trim() && `EMAIL:${o.email.trim()}`, 'END:VCARD'].filter(Boolean).join('\n');
      break;
    }
    case 'link':
      if (!texto) throw new Error('Digite o link.');
      conteudo = /^[a-z][a-z0-9+.-]*:/i.test(texto) ? texto : `https://${texto}`;
      break;
    default:
      if (!texto) throw new Error('Digite o texto.');
      conteudo = texto;
  }
  onProgress(0.5, 'Desenhando o QR code…');
  const saida = await qrArquivos(conteudo, 'qrcode', o.cor || '#000000', 'M', logo);
  onProgress(1, 'Pronto!');
  return saida;
}
