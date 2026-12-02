// Pix estático (BR Code): EMV TLV + CRC16-CCITT. Código próprio, sem biblioteca.
// Fonte: Manual do BR Code e Manual de Padrões para Iniciação do Pix, Banco Central do Brasil.

export function crc16(s: string): string {
  let crc = 0xffff;
  for (let i = 0; i < s.length; i++) {
    crc ^= s.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

const tlv = (id: string, v: string) => `${id}${String(v.length).padStart(2, '0')}${v}`;

/** Tira acento e tudo que não é ASCII visível (o BR Code só aceita isso nesses campos). */
export const ascii = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7e]/g, '').trim();

const cpfOk = (d: string) => {
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  for (const n of [9, 10]) {
    let s = 0;
    for (let i = 0; i < n; i++) s += Number(d[i]) * (n + 1 - i);
    if (((s * 10) % 11) % 10 !== Number(d[n])) return false;
  }
  return true;
};

// Aceita CNPJ numérico e o alfanumérico (valor de cada caractere = código ASCII - 48).
const cnpjOk = (c: string) => {
  if (!/^[A-Z0-9]{12}\d{2}$/.test(c) || /^(.)\1+$/.test(c)) return false;
  for (const n of [12, 13]) {
    let s = 0;
    for (let i = 0; i < n; i++) s += (c.charCodeAt(i) - 48) * (((n - 1 - i) % 8) + 2);
    const r = s % 11;
    if ((r < 2 ? 0 : 11 - r) !== Number(c[n])) return false;
  }
  return true;
};

/** Valida e normaliza a chave Pix. Lança Error em português se não reconhecer. */
export function normalizarChave(entrada: string): string {
  const k = entrada.trim();
  if (!k) throw new Error('Digite a chave Pix.');
  if (k.includes('@')) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k) || k.length > 77) throw new Error('O e-mail da chave Pix parece estar errado. Confira e tente de novo.');
    return k.toLowerCase();
  }
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(k)) return k.toLowerCase();
  if (k.startsWith('+')) {
    const d = k.replace(/\D/g, '');
    if (!/^55\d{10,11}$/.test(d)) throw new Error('Celular: digite +55, o DDD e o número. Exemplo: +5511912345678.');
    return `+${d}`;
  }
  const limpo = k.replace(/[.\-/\s()]/g, '').toUpperCase();
  if (/^\d{11}$/.test(limpo)) {
    if (cpfOk(limpo)) return limpo;
    throw new Error('Este CPF não é válido. Confira os números. Se for um celular, digite com +55 e o DDD.');
  }
  if (/^[A-Z0-9]{14}$/.test(limpo)) {
    if (cnpjOk(limpo)) return limpo;
    throw new Error('Este CNPJ não é válido. Confira os números e letras.');
  }
  if (/^\d{10}$/.test(limpo)) throw new Error('Celular: digite com +55 e o DDD. Exemplo: +5511912345678.');
  throw new Error('Não reconheci a chave. Use CPF, CNPJ, celular com +55, e-mail ou chave aleatória (a que tem letras e traços).');
}

export interface PixDados { chave: string; nome: string; cidade: string; valor?: number; txid?: string }

/** Monta o texto do "copia e cola" (e do QR code). */
export function gerarPix(d: PixDados): string {
  const chave = normalizarChave(d.chave);
  const nome = ascii(d.nome).slice(0, 25).trim();
  const cidade = ascii(d.cidade).slice(0, 15).trim();
  if (!nome) throw new Error('Digite o nome de quem recebe (até 25 letras, sem acento).');
  if (!cidade) throw new Error('Digite a cidade de quem recebe (até 15 letras, sem acento).');
  const txid = (d.txid ?? '').trim() || '***';
  if (txid !== '***' && !/^[A-Za-z0-9]{1,25}$/.test(txid)) throw new Error('O identificador só pode ter letras e números, até 25, sem espaço.');
  let valor = '';
  if (d.valor) {
    if (!(d.valor > 0) || d.valor > 99999999999) throw new Error('O valor precisa ser maior que zero.');
    valor = tlv('54', d.valor.toFixed(2));
  }
  const corpo =
    tlv('00', '01') +
    tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', chave)) +
    tlv('52', '0000') + tlv('53', '986') + valor + tlv('58', 'BR') + tlv('59', nome) + tlv('60', cidade) +
    tlv('62', tlv('05', txid)) + '6304';
  return corpo + crc16(corpo);
}
