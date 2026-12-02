// Gravação no navegador (MediaRecorder). Nada é enviado; o arquivo fica na memória até a pessoa baixar.

/** Grava `stream` até `parar` disparar. Devolve o arquivo e a extensão certa para o que o navegador gravou. */
export function gravar(stream: MediaStream, parar: AbortSignal, mimes: string[], onTick?: (segundos: number) => void): Promise<{ blob: Blob; ext: string }> {
  const mime = mimes.find((m) => MediaRecorder.isTypeSupported(m));
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: Blob[] = [];
  const t0 = Date.now();
  const tick = onTick && setInterval(() => onTick((Date.now() - t0) / 1000), 500);
  return new Promise((resolve, reject) => {
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onerror = () => reject(new Error('A gravação parou por um erro. Tente de novo.'));
    rec.onstop = () => {
      clearInterval(tick);
      stream.getTracks().forEach((t) => t.stop());
      const type = rec.mimeType || mime || 'video/webm';
      const ext = type.includes('mp4') ? (type.startsWith('audio') ? 'm4a' : 'mp4') : type.includes('ogg') ? 'ogg' : 'webm';
      resolve({ blob: new Blob(chunks, { type }), ext });
    };
    rec.start(1000);
    // Se a pessoa parar o compartilhamento pelo botão do navegador, a gravação termina junto.
    stream.getTracks()[0]?.addEventListener('ended', () => rec.state !== 'inactive' && rec.stop());
    parar.addEventListener('abort', () => rec.state !== 'inactive' && rec.stop(), { once: true });
  });
}
