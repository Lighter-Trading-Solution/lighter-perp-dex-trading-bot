export function hardStopHit(dailyPnl: number, stopUsd: number): boolean {
  return dailyPnl <= -Math.abs(stopUsd);
}
