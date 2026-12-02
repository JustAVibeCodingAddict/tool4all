import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crc16, gerarPix, normalizarChave } from '../../src/lib/pix.ts';

// Exemplo do Manual de Padrões para Iniciação do Pix / Manual do BR Code (Banco Central do Brasil):
// chave 123e4567-e12b-12d1-a456-426655440000, "Fulano de Tal", BRASILIA, sem valor. CRC esperado: 1D3D.
// (Não consegui abrir o PDF do BCB daqui; o valor 1D3D vem de transcrições do exemplo do manual. Conferir no PDF.)
const OFICIAL = '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D';

test('CRC16-CCITT inclui o "6304" e reproduz o exemplo oficial', () => {
  assert.equal(crc16(OFICIAL.slice(0, -4)), '1D3D');
  assert.equal(crc16('123456789'), '29B1'); // vetor padrão CRC-16/CCITT-FALSE
});

test('gerarPix reproduz o exemplo oficial', () => {
  assert.equal(gerarPix({ chave: '123e4567-e12b-12d1-a456-426655440000', nome: 'Fulano de Tal', cidade: 'BRASILIA' }), OFICIAL);
});

test('valor, identificador, acento e limites', () => {
  const p = gerarPix({ chave: 'a@b.com', nome: 'José da Conceição Aparecida Santos Lima', cidade: 'São Luís do Maranhão', valor: 10.5, txid: 'PEDIDO1' });
  assert.ok(p.includes('540510.50'));
  assert.ok(p.includes('5925Jose da Conceicao Apareci'));
  assert.ok(p.includes('6015Sao Luis do Mar'));
  assert.ok(p.includes('0507PEDIDO1'));
  assert.equal(crc16(p.slice(0, -4)), p.slice(-4));
  assert.throws(() => gerarPix({ chave: 'a@b.com', nome: '', cidade: 'X' }), /nome/);
  assert.throws(() => gerarPix({ chave: 'a@b.com', nome: 'X', cidade: 'X', txid: 'com espaço' }), /identificador/);
  assert.throws(() => gerarPix({ chave: 'a@b.com', nome: 'X', cidade: 'X', valor: -1 }), /valor/);
});

test('chaves: CPF, CNPJ, celular, e-mail, aleatória', () => {
  assert.equal(normalizarChave('529.982.247-25'), '52998224725');
  assert.equal(normalizarChave('11.222.333/0001-81'), '11222333000181');
  assert.equal(normalizarChave('+55 (11) 91234-5678'), '+5511912345678');
  assert.equal(normalizarChave(' Fulano@Mail.com '), 'fulano@mail.com');
  assert.equal(normalizarChave('123E4567-E12B-12D1-A456-426655440000'), '123e4567-e12b-12d1-a456-426655440000');
  assert.throws(() => normalizarChave('111.111.111-11'), /CPF/);
  assert.throws(() => normalizarChave('11222333000182'), /CNPJ/);
  assert.throws(() => normalizarChave('11912345678'), /CPF/);
  assert.throws(() => normalizarChave('1191234567'), /55/);
  assert.throws(() => normalizarChave(''), /chave/);
  assert.throws(() => normalizarChave('oi'), /reconheci/);
});
