export function combineScore(input: { litRatio: number; hotspotPenalty: number }): number {
  const score = 0.7 * input.litRatio + 0.3 * (1 - input.hotspotPenalty);
  return Math.max(0, Math.min(1, score));
}
