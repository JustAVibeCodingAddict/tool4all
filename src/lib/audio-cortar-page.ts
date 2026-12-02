// Interface de "Cortar áudio" e "Fazer toque": ouvir, marcar início e fim (digitando), cortar e baixar.
import { formatTime } from './audio-math';
import { pegar } from './levar-arquivo';

const mods = import.meta.glob('../tools/*.ts');

/** `root` fica depois da área de soltar; `max` = limite em segundos (toque). */
export function montar(root: HTMLElement, id: string, max?: number, tag: 'audio' | 'video' = 'audio') {
  root.innerHTML = `
    <div class="cortar" hidden>
      <h2>2. Ouça e escolha o pedaço</h2>
      <p class="soft" data-nome></p>
      <${tag} controls data-player style="max-width:100%"></${tag}>
      <div class="field"><label for="${id}-ini">Início (minutos:segundos)</label><input id="${id}-ini" type="text" inputmode="decimal" value="0:00" autocomplete="off">
        <button class="btn secondary" type="button" data-marcar-ini>Usar o ponto onde o player está</button></div>
      <div class="field"><label for="${id}-fim">Fim (minutos:segundos)</label><input id="${id}-fim" type="text" inputmode="decimal" autocomplete="off">
        <button class="btn secondary" type="button" data-marcar-fim>Usar o ponto onde o player está</button>
        <p class="help">${max ? `O toque pode ter até ${max} segundos.` : 'Deixe vazio para ir até o final.'}</p></div>
      <button class="btn" type="button" data-cortar>${max ? 'Fazer o toque' : 'Cortar'}</button>
      <p class="error-msg" role="alert" data-erro></p>
      <p aria-live="polite" data-estado></p>
      <div data-pronto hidden><p><strong>Pronto!</strong> Ouça e baixe:</p><${tag} controls data-saida style="max-width:100%"></${tag}><p><a class="btn" data-baixar></a></p></div>
    </div>`;
  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const painel = q('.cortar'), player = q<HTMLMediaElement>('[data-player]');
  const ini = q<HTMLInputElement>(`#${id}-ini`), fim = q<HTMLInputElement>(`#${id}-fim`);
  const erro = q('[data-erro]'), estado = q('[data-estado]'), pronto = q('[data-pronto]');
  let file: File | undefined;
  let urlSaida = '';

  const carregar = (f: File) => {
    file = f;
    player.src = URL.createObjectURL(file);
    q('[data-nome]').textContent = file.name;
    ini.value = '0:00'; fim.value = max ? formatTime(max) : '';
    erro.textContent = ''; pronto.hidden = true; painel.hidden = false;
    player.addEventListener('loadedmetadata', () => { if (!max) fim.value = formatTime(player.duration); }, { once: true });
  };
  document.addEventListener('arquivos', (e) => carregar((e as CustomEvent<File[]>).detail[0]));
  void pegar().then((fs) => fs[0] && carregar(fs[0]));
  q('[data-marcar-ini]').addEventListener('click', () => { ini.value = formatTime(player.currentTime); });
  q('[data-marcar-fim]').addEventListener('click', () => { fim.value = formatTime(player.currentTime); });

  const botao = q<HTMLButtonElement>('[data-cortar]');
  botao.addEventListener('click', async () => {
    erro.textContent = ''; pronto.hidden = true; botao.disabled = true;
    try {
      const { run } = (await mods[`../tools/${id}.ts`]()) as { run: Function };
      const [saida] = await run([file], { inicio: ini.value, fim: fim.value }, (_f: number, l: string) => { estado.textContent = l; });
      URL.revokeObjectURL(urlSaida);
      urlSaida = URL.createObjectURL(saida.blob);
      q<HTMLMediaElement>('[data-saida]').src = urlSaida;
      const a = q<HTMLAnchorElement>('[data-baixar]');
      a.href = urlSaida; a.download = saida.name; a.textContent = `Baixar ${saida.name}`;
      pronto.hidden = false; estado.textContent = '';
    } catch (e) {
      estado.textContent = '';
      erro.textContent = e instanceof Error ? e.message : 'Algo deu errado. Tente de novo.';
    } finally { botao.disabled = false; if (pronto.hidden) botao.focus(); } // o botão desligado perde o foco; em erro, devolve
  });
}
