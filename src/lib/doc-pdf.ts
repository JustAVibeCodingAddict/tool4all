// Ajudantes de texto para PDF feito com pdf-lib (fontes padrão: só aceitam letras do português/Latin-1).
import type { PDFFont } from 'pdf-lib';

/** Troca o que a fonte padrão não sabe escrever (emoji, aspas curvas etc.) para não dar erro. */
export function seguro(s: string): string {
  return s
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/•/g, '-')
    .replace(/\t/g, ' ').replace(/[^\n\x20-\x7e¡-ÿ]/g, '');
}

/** Quebra o texto em linhas que cabem na largura (respeita Enter). */
export function quebrar(font: PDFFont, size: number, texto: string, largura: number): string[] {
  const linhas: string[] = [];
  for (const par of seguro(texto).split('\n')) {
    let atual = '';
    for (const palavra of par.split(' ')) {
      const t = atual ? `${atual} ${palavra}` : palavra;
      if (font.widthOfTextAtSize(t, size) <= largura || !atual) atual = t;
      else { linhas.push(atual); atual = palavra; }
    }
    linhas.push(atual);
  }
  return linhas;
}
