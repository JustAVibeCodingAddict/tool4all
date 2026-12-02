/** Lado menor do vídeo conforme os bits por segundo disponíveis (nunca aumenta o vídeo). */
export function ladoMenor(videoBps: number, original: number) {
  const alvo = videoBps >= 1_500_000 ? 720 : videoBps >= 600_000 ? 480 : 360;
  return Math.min(alvo, original);
}
