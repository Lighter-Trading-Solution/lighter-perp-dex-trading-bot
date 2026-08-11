export function pointsScore(volumeUsd: number, pnlUsd: number, pointsWeight: number): number {
  return volumeUsd * 0.0001 * pointsWeight + pnlUsd * (1 - pointsWeight);
}
