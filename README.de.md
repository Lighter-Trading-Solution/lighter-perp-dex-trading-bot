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
  Sprachen: [English](README.md) · [中文](README.zh.md) · **Deutsch** · [Español](README.es.md)
</p>

> **Suchbegriffe:** lighter dex bot · lighter perpetual trading · hyperliquid rival bot · emerging perp DEX

---

## Projekt-Workflow

Klonen → konfigurieren → Paper → Credentials → Live. Risk immer an.

```mermaid
flowchart LR
  A[Repo klonen] --> B[npm install]
  B --> C[settings.json]
  C --> D[typecheck + test]
  D --> E[npm run paper]
  E --> F{Paper OK?}
  F -->|Ja| G[.env füllen]
  F -->|Tunen| C
  G --> H[npm run live --confirm-live]
  H --> I[Monitor / Risk]
  I -->|Limit| J[Halt]
```

| | |
|--|--|
| `npm run paper` | Zuerst Paper — keine Keys für Simulation |
| `npm run live` | Benötigt `--confirm-live` + Venue-Credentials |

---

## Platform-Fit

| | |
|--|--|
| Venue | lighter |
| Chain | Emerging L2 / appchain |
| Modell | CLOB rival to Hyperliquid |
| Edge | Emerging Hyperliquid rival — points-aware volume with hard PnL brakes |
| Execution | Paper-Simulator + Live-Adapter (Confirm-Gate) |

---

## Handelsstrategie

Emerging HL-Rivals (Lighter, Aster) konkurrieren über **Points, Rebates, dünne Mikrostruktur**. Bot handelt nur wenn **Edge in bps** nach Kosten klar ist, optional **Points-Weight**, Maker-Bias, plus **Hard-PnL-Stop**.

### So funktioniert es
- **Edge-Filter** — ≥ `minExpectedEdgeBps` nach Fees/Rebates.
- **Points-Overlay** — `pointsWeight` in Score (nicht über Risk).
- **Maker-Bias** — Resting Liquidity bevorzugen.
- **Trade-Budget** — `maxTradesPerDay` + Risk%.
- **Hard-PnL-Stop** — Halt bei −`hardPnlStopUsd`.
- **Guard** — Extra Ops-Rails für Emerging Venues.

### Wann der Edge erscheint
**Bestes Regime:** Incentive-Saisons mit echtem zweiseitigem Flow.

### Wann es scheitert
**Scheitert bei:** Rule-Changes, Illiquidität, Adverse Selection, zu engem Hard-Stop.

### Schlüsselparameter (`settings.json`)
- `minExpectedEdgeBps`
- `pointsWeight`
- `makerBias`, `maxTradesPerDay`, `riskPerTradePct`
- `hardPnlStopUsd`
- `risk.*`

### Strategiespezifische Risiken
- Incentive-APY ≠ Edge.
- Höheres API/Chain-Reiferisiko.
- Nie für Points oversized.


---

## Strategie-Diagramm

```mermaid
flowchart TD
  S[Mikrostruktur + Incentives] --> E{Edge ≥ min bps?}
  E -->|Nein| H[Skip]
  E -->|Ja| P[+ Points Weight]
  P --> M{Maker Bias?}
  M -->|Ja| Mk[Resting]
  M -->|Nein| Tk[Taker]
  Mk --> G[Hard PnL + Risk]
  Tk --> G
  G -->|OK| X[Paper / Live]
  G -->|Stop| Halt[Halt]
```

---

## Architektur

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

## Schnellstart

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

## Konfiguration

`settings.json` — strategy + risk + paper/live flags.  
`.env` — secrets only (see `.env.example`).

---

## Risiko & Sicherheit

- Live refuses without `--confirm-live` and venue credentials
- Prefer `live.dryRunOrders: true` until proven
- Never enable withdrawal / transfer permissions on trading keys
- Daily loss / drawdown / notional / leverage caps + kill switch
- On-chain: gas, RPC, sequencer, and smart-contract risk apply

---

## Haftungsausschluss

MIT-Bildungssoftware — **keine Finanzberatung**. Perp-DEX-/On-Chain-Trading kann Totalverlust bedeuten (inkl. Smart-Contract- und Liquidationsrisiko).

## Lizenz

MIT — siehe [LICENSE](LICENSE).
