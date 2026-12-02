import { gravar } from '../lib/audio-gravar';

const VIDEO = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];

/** Grava a tela até `input.parar` disparar. Chame só depois de um clique. Com câmera, a câmera vai num segundo arquivo. */
export async function run(input: File[] | Record<string, unknown>, o: Record<string, unknown>, onProgress: (f: number, l: string) => void) {
  const { parar } = input as { parar: AbortSignal };
  if (!navigator.mediaDevices?.getDisplayMedia) throw new Error('Este aparelho não grava a tela pelo navegador. No celular, use o gravador de tela que já vem nele (veja as instruções nesta página).');
  let tela: MediaStream;
  try {
    tela = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
  } catch (e) {
    throw new Error((e as DOMException).name === 'NotAllowedError' ? 'Você não escolheu o que gravar (ou o navegador não deixou). Clique em Começar e escolha a tela ou a janela.' : 'Não consegui começar a gravar a tela.');
  }
  const extras: MediaStreamTrack[] = [];
  let cam: MediaStream | undefined;
  try {
    if (o.microfone) extras.push(...(await navigator.mediaDevices.getUserMedia({ audio: true })).getAudioTracks());
    if (o.camera) cam = await navigator.mediaDevices.getUserMedia({ video: true });
  } catch {
    tela.getTracks().forEach((t) => t.stop());
    cam?.getTracks().forEach((t) => t.stop());
    throw new Error('Sem permissão para o microfone ou a câmera. Libere no cadeado ao lado do endereço do site, ou desmarque a opção.');
  }
  // Som do computador + microfone viram uma trilha só.
  const sons = [...tela.getAudioTracks(), ...extras];
  let ctx: AudioContext | undefined;
  const stream = new MediaStream(tela.getVideoTracks());
  if (sons.length) {
    ctx = new AudioContext();
    const dest = ctx.createMediaStreamDestination();
    for (const t of sons) ctx.createMediaStreamSource(new MediaStream([t])).connect(dest);
    stream.addTrack(dest.stream.getAudioTracks()[0]);
  }
  const p = gravar(stream, parar, VIDEO, (s) => onProgress(0, `Gravando… ${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`));
  // A câmera para junto com a tela (mesmo se a pessoa parar pelo botão do navegador).
  const fim = new AbortController();
  parar.addEventListener('abort', () => fim.abort());
  void p.then(() => fim.abort(), () => fim.abort());
  const pc = cam && gravar(cam, fim.signal, VIDEO);
  const [a, b] = await Promise.all([p, pc]);
  sons.forEach((t) => t.stop());
  void ctx?.close();
  return [{ name: `tela.${a.ext}`, blob: a.blob }, ...(b ? [{ name: `camera.${b.ext}`, blob: b.blob }] : [])];
}
