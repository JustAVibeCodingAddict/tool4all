// pdf.js carregado só quando preciso, com o motor servido pelo próprio site (nada de CDN).
import { MSG_ABRIR, MSG_SENHA } from './pdf-util';

export async function abrirComPdfjs(file: File) {
  const pdfjs = await import('pdfjs-dist');
  const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  // Dentro de um Web Worker o pdf.js não acha sozinho o seu worker: criamos aqui.
  if (typeof document === 'undefined') pdfjs.GlobalWorkerOptions.workerPort = new Worker(workerUrl, { type: 'module' });
  else pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  try {
    return await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  } catch (e) {
    throw new Error((e as { name?: string })?.name === 'PasswordException' ? MSG_SENHA : MSG_ABRIR);
  }
}
