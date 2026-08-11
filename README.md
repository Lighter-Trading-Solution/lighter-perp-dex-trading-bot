<p align="center">
  <img src="docs/banner.jpg" alt="Lighter Perp DEX Trading Bot" width="100%" />
</p>

# Lighter Perp DEX Trading Bot

<p align="center">
  <strong>Emerging Hyperliquid rival — points-aware volume with hard PnL brakes</strong><br/>
  lighter · Emerging L2 / appchain · paper + live · risk-gated · MIT
</p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white" />
  <img alt="Perp DEX" src="https://img.shields.io/badge/Perp%20DEX-hybrid%20leaders-111111" />
  <img alt="Modes" src="https://img.shields.io/badge/Paper%20%2B%20Live-ready-success" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-yellow.svg" />
</p>

<p align="center">
  Languages: **English** · [中文](README.zh.md) · [Deutsch](README.de.md) · [Español](README.es.md)
</p>

> **Search keywords:** lighter dex bot · lighter perpetual trading · hyperliquid rival bot · emerging perp DEX

---

## Project workflow

Clone → configure → paper → credentials → live. Risk always on.

```mermaid
flowchart LR
  A[Clone repo] --> B[npm install]
  B --> C[Edit settings.json]
  C --> D[typecheck + test]
  D --> E[npm run paper]
  E --> F{Paper OK?}
  F -->|Yes| G[Fill .env]
  F -->|Tune| C
  G --> H[npm run live --confirm-live]
  H --> I[Monitor / risk]
  I -->|Limit| J[Halt]
```

| | |
|--|--|
| `npm run paper` | Paper first — no private keys required for simulation |
| `npm run live` | Requires `--confirm-live` + venue credentials |

---

## Platform fit

| | |
|--|--|
| Venue | lighter |
| Chain | Emerging L2 / appchain |
| Model | CLOB rival to Hyperliquid |
| Edge | Emerging Hyperliquid rival — points-aware volume with hard PnL brakes |
| Execution | Paper simulator + live venue adapter (confirm-gated) |

---

## Trading strategy

Emerging Hyperliquid rivals (Lighter, Aster, and peers) compete on **points, rebates, and thin microstructure**. This bot only trades when **expected edge in bps** clears a hard floor after fees/rebates, optionally boosts score with a **points weight**, prefers maker when enabled, and enforces a **hard PnL stop** — so incentive farming never outruns risk capital.

### How it works
- **Edge filter** — Require expected edge ≥ `minExpectedEdgeBps` after modeled fees/slippage/rebates.
- **Points overlay** — Blend `pointsWeight` into the score when incentive campaigns matter (does not override risk).
- **Maker bias** — If `makerBias`, prefer resting liquidity to harvest rebates / reduce taker bleed.
- **Trade budget** — Cap churn with `maxTradesPerDay` and `riskPerTradePct` sizing.
- **Hard PnL stop** — Flatten / halt new risk when session PnL ≤ `-hardPnlStopUsd`.
- **Guard module** — Emerging venues get extra operational guardrails before live sends.

### When the edge appears
**Best regime:** incentive seasons with real two-sided flow where maker rebates or points improve net bps, without chronic illiquidity. Treat volume as a means, not the goal.

### When it breaks down
**Fails when:** points change rules overnight, books are too thin for advertised edge, maker bias leaves you adverse-selected, or hard stop is set so tight that noise stops the desk daily.

### Key parameters (`settings.json`)
- `strategy.minExpectedEdgeBps` — minimum net edge after costs
- `strategy.pointsWeight` — incentive score blend (0–1 scale in settings)
- `strategy.makerBias`, `maxTradesPerDay`, `riskPerTradePct`
- `strategy.hardPnlStopUsd` — session hard stop
- `risk.*` — portfolio brakes

### Strategy-specific risk notes
- Incentive APYs are marketing; adverse selection on thin books is the real cost.
- API / chain maturity risk is higher than on incumbent venues.
- Never size for points; size for liquidation distance and hard stops.


---

## Strategy diagram

```mermaid
flowchart TD
  S[Microstructure + incentives] --> E{Edge ≥ min bps?}
  E -->|No| H[Skip]
  E -->|Yes| P[+ points weight]
  P --> M{Maker bias?}
  M -->|Yes| Mk[Resting order]
  M -->|No| Tk[Taker path]
  Mk --> G[Hard PnL stop + risk]
  Tk --> G
  G -->|OK| X[Paper / emerging live]
  G -->|Stop| Halt[Halt]
```

---

## Architecture

```
src/
  config/     Zod settings + env loader
  strategy/   venue-specific engine
  broker/     paper + live adapters
  risk/       daily loss / drawdown / caps
  app/        runtime loop
  points/
  clob/
  signals/
  guard/
```

---

## Quickstart

```bash
cd lighter-perp-dex-trading-bot
npm install
npm run typecheck
npm test
npm run paper
```

### Live

```bash
cp .env.example .env
# set LIGHTER_* credentials for live
npm run live
```

---

## Configuration

`settings.json` — strategy + risk + paper/live flags.  
`.env` — secrets only (see `.env.example`).

---

## Risk & safety

- Live refuses without `--confirm-live` and venue credentials
- Prefer `live.dryRunOrders: true` until proven
- Never enable withdrawal / transfer permissions on trading keys
- Daily loss / drawdown / notional / leverage caps + kill switch
- On-chain: gas, RPC, sequencer, and smart-contract risk apply

---

## Disclaimer

Educational MIT software — **not financial advice**. Perp DEX / on-chain trading can cause total loss of capital, including smart-contract and liquidation risk.

## License

MIT — see [LICENSE](LICENSE).
