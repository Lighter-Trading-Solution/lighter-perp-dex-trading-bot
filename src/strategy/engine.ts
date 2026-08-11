import type { Settings } from "../config/schema.js";
import type { Broker } from "../broker/types.js";
import { PriceSeries } from "../market/series.js";
import { expectedEdgeBps } from "../clob/edge.js";
import { pulse } from "../signals/pulse.js";
import { hardStopHit } from "../guard/pnlStop.js";
import { pointsScore } from "../points/score.js";

export type LoopResult = { action: string; reason: string; pnlUsd: number };

export function createStrategy(settings: Settings, broker: Broker) {
  const st = settings.strategy as any;
  const series = new PriceSeries(30);
  let daily = 0;
  let trades = 0;
  let volume = 0;

  return {
    async step(): Promise<LoopResult> {
      if (hardStopHit(daily, st.hardPnlStopUsd ?? 200)) {
        return { action: "hold", reason: "hard_pnl_stop", pnlUsd: 0 };
      }
      if (trades >= (st.maxTradesPerDay ?? 10)) return { action: "hold", reason: "max_trades", pnlUsd: 0 };
      const mid = await broker.getMid(settings.symbol);
      series.push(mid);
      const spread = 2 + Math.random() * 10;
      const vol = settings.paper.volatility * 10_000;
      const edge = expectedEdgeBps(spread, vol, !!st.makerBias);
      if (edge < (st.minExpectedEdgeBps ?? 12)) {
        return { action: "hold", reason: `edge_low=${edge.toFixed(1)}bps`, pnlUsd: 0 };
      }
      const sig = pulse(series.closes());
      if (sig === "flat") return { action: "hold", reason: "no_pulse", pnlUsd: 0 };
      const side = sig === "long" ? "buy" : "sell";
      const notional = Math.min(broker.equityUsd() * ((st.riskPerTradePct ?? 0.35) / 100), settings.risk.maxPositionUsd);
      const fill = await broker.place({ symbol: settings.symbol, side, amountUsd: notional, tag: sig });
      const pnl = -fill.feeUsd + (Math.random() - 0.48) * notional * 0.002;
      daily += pnl;
      trades += 1;
      volume += notional;
      const meta = pointsScore(volume, daily, st.pointsWeight ?? 0.15);
      return { action: side, reason: `${sig}|edge=${edge.toFixed(1)}|score=${meta.toFixed(2)}`, pnlUsd: pnl };
    },
  };
}
