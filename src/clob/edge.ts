export function expectedEdgeBps(spreadBps: number, volatilityBps: number, makerBias: boolean): number {
  const base = volatilityBps * 0.15 - spreadBps * (makerBias ? 0.3 : 0.8);
  return base;
}
