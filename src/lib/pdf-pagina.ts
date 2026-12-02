// Parte comum das páginas próprias de PDF (organizar, assinar, preencher): progresso, erro e links de baixar.
import type { Progresso, Saida } from './pdf-util';

const mb = (n: number) =>
  n < 1048576 ? `${Math.max(1, Math.round(n / 1024)).toLocaleString('pt-BR')} KB` : `${(n / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;

/** Põe erro, barra de progresso e resultado dentro de `host`; devolve `rodar` (com tratamento de erro) e `erro`. */
export function prepararSaida(host: HTMLElement, botao: HTMLButtonElement) {
  host.innerHTML = `
    <p class="erro error-msg" role="alert" data-erro></p>
    <progress max="1" value="0" hidden aria-labelledby="pp-rotulo"></progress>
    <p class="rotulo" id="pp-rotulo" aria-live="polite" data-rotulo></p>
    <div class="pronto" data-pronto hidden>
      <p class="ok" tabindex="-1" data-ok>Pronto! Seu arquivo está pronto para baixar.</p>
      <ul class="saidas" data-saidas></ul>
    </div>`;
  const $ = <T extends HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const bar = $<HTMLProgressElement>('progress'), rotulo = $('[data-rotulo]'), pronto = $('[data-pronto]'), msg = $('[data-erro]');
  const urls: string[] = [];
  const erro = (m: string) => { msg.textContent = m; };

  async function rodar(fn: (p: Progresso) => Promise<Saida>) {
    erro(''); pronto.hidden = true; botao.disabled = true; bar.hidden = false; bar.removeAttribute('value'); rotulo.textContent = 'Preparando…';
    try {
      const out = await fn((f, l) => { bar.value = f; rotulo.textContent = l; });
      urls.splice(0).forEach(URL.revokeObjectURL);
      $('[data-saidas]').replaceChildren(...out.map(({ name, blob }) => {
        const li = document.createElement('li'), a = document.createElement('a');
        const url = URL.createObjectURL(blob); urls.push(url);
        a.href = url; a.download = name; a.className = 'btn'; a.textContent = `Baixar ${name} (${mb(blob.size)})`;
        li.append(a); return li;
      }));
      pronto.hidden = false; $('[data-ok]').focus();
    } catch (e) {
      erro(e instanceof Error && e.message ? e.message : 'Algo deu errado. Tente de novo; se continuar, tente com outro arquivo.');
    } finally {
      bar.hidden = true; rotulo.textContent = ''; botao.disabled = false;
    }
  }
  return { rodar, erro, limpar: () => { erro(''); pronto.hidden = true; } };
}

/** Desenha a página `n` num <canvas> com o lado maior de `lado` pixels de CSS (nítido em tela de celular). */
export async function miniatura(doc: import('pdfjs-dist').PDFDocumentProxy, n: number, lado: number) {
  const page = await doc.getPage(n);
  const base = page.getViewport({ scale: 1 });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vp = page.getViewport({ scale: (lado * dpr) / Math.max(base.width, base.height) });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(vp.width); canvas.height = Math.ceil(vp.height);
  canvas.style.width = `${canvas.width / dpr}px`; canvas.style.height = `${canvas.height / dpr}px`;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, canvas, viewport: vp }).promise;
  return { canvas, proporcao: base.width / base.height };
}
