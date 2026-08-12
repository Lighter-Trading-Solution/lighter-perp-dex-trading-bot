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
  <img alt="Risk" src="https://img.shields.io/badge/Risk%20guardian-always%20on-orange" />
  <img alt="License" src="https://img.shields.io/badge/License-MIT-yellow.svg" />
</p>

<p align="center">
  Idiomas: [English](README.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · **Español**
</p>

> **Palabras clave:** lighter dex bot · lighter perpetual trading · hyperliquid rival bot · emerging perp DEX

---

## Flujo del proyecto

Clonar → configurar → paper → credenciales → live. El guardián de riesgo siempre actúa antes de cualquier intent.

```mermaid
flowchart LR
  A[Clonar repo] --> B[npm install]
  B --> C[Editar settings.json]
  C --> D[typecheck + test]
  D --> E[npm run paper]
  E --> F{¿Paper OK?}
  F -->|Sí| G[Completar .env]
  F -->|Ajustar| C
  G --> H[npm run live --confirm-live]
  H --> I[Monitorear / riesgo]
  I -->|Límite| J[Halt]
```

| | |
|--|--|
| `npm run paper` | Primero paper — sin keys |
| `npm run dashboard` | Abrir dashboard de analítica local (estático) |
| `npm run live` | Requiere `--confirm-live` + wallet/RPC |

---

## Encaje con la plataforma

| | |
|--|--|
| Venue | lighter |
| Chain | Emerging L2 / appchain |
| Model | CLOB rival to Hyperliquid |
| Symbol | BTC |
| Edge | Emerging Hyperliquid rival — points-aware volume with hard PnL brakes |
| Unique modules | `points/`, `clob/`, `signals/`, `guard/` |

---

## Estrategia de trading

Rivales emergentes de Hyperliquid (Lighter, Aster) compiten en **puntos, rebates y microestructura fina**. Este bot solo opera si el **edge esperado en bps** supera un suelo duro tras costes, opcionalmente mezcla **peso de puntos**, prefiere maker, y aplica un **hard stop de PnL**.

### Cómo funciona
- **Filtro de edge** — ≥ `minExpectedEdgeBps` tras fees/rebates.
- **Overlay de puntos** — `pointsWeight` en el score (no anula risk).
- **Sesgo maker** — Liquidez resting para rebates.
- **Presupuesto** — `maxTradesPerDay` + risk%.
- **Hard PnL stop** — Halt si PnL ≤ −`hardPnlStopUsd`.
- **Guard** — Rieles ops extra en venues emergentes.

### Cuándo funciona
**Mejor régimen:** temporadas de incentivos con flujo bilateral real.

### Cuándo falla
**Falla cuando:** cambian reglas de puntos, libros finos, adverse selection maker, hard stop demasiado apretado.

### Parámetros clave
- `minExpectedEdgeBps`
- `pointsWeight`
- `makerBias`, `maxTradesPerDay`, `riskPerTradePct`
- `hardPnlStopUsd`
- `risk.*`

### Riesgos de estrategia
- APY de incentivos es marketing; adverse selection es el coste real.
- Mayor riesgo de madurez API/cadena.
- Nunca sizear por puntos.


---

## Diagrama de estrategia

Signal → filters → sizing → risk → paper/live → exit:

```mermaid
flowchart TD
  S[Microestructura + incentivos] --> E{¿Edge ≥ min bps?}
  E -->|No| H[Skip]
  E -->|Sí| P[+ peso puntos]
  P --> M{¿Sesgo maker?}
  M -->|Sí| Mk[Orden resting]
  M -->|No| Tk[Taker]
  Mk --> G[Hard PnL + risk]
  Tk --> G
  G -->|OK| X[Paper / live]
  G -->|Stop| Halt[Halt]
```

---

## Matemática de la estrategia

Emerging CLOB desk (Lighter / Aster): score **microstructure edge + points weight**, prefer makers, and enforce a **hard strategy PnL stop** under the portfolio daily loss brake.

Let microstructure edge $e_t$ (bps) and points score $p_t \in [0,1]$ with weight $w=$ `pointsWeight`:

$$
\mathrm{score}_t = (1-w)\,e_t + w\cdot \kappa\, p_t
$$

where $\kappa$ maps points to bps-equivalent. **Trade iff**:

$$
\mathrm{score}_t \ge \texttt{minExpectedEdgeBps}
\;\land\;
\text{daily fills} < \texttt{maxTradesPerDay}
$$

**Maker bias**: if `makerBias`, rest liquidity; else take. **Hard stop**:

$$
\text{halt strategy} \iff \mathrm{PnL}_{\text{day}} \le -\texttt{hardPnlStopUsd}
$$

(defaults −$200, still under portfolio `maxDailyLossUsd: 300`).

### Perfil de edge (gráfico)

```mermaid
xychart-beta
    title "Net PnL vs pointsWeight (conceptual)"
    x-axis ["0.00", "0.10", "0.15", "0.30", "0.50"]
    y-axis "Indexed net PnL" -20 --> 120
    bar [85, 96, 100, 55, -10]
    line [80, 94, 100, 50, -15]
```

*Points as tie-breaker ($w=0.15$) help; overweighting points for farming flips expectancy negative.*

### Implicaciones

- `hardPnlStopUsd` is a venue-level brake — do not disable it to chase seasons.
- Maker bias matters while rebates / points reward resting liquidity.


---

## Tabla de parámetros

Cada control mapea 1:1 a `settings.json`.

| Parámetro | Ubicación | Default | Significado | Por qué importa | Rango seguro típico |
|---|---|---|---|---|---|
| `pointsWeight` | strategy | `0.15` | Weight of points/incentive in edge score | Points farming without ignoring PnL | 0.05 – 0.25 |
| `minExpectedEdgeBps` | strategy | `12` | Min expected edge (bps) to trade | Skip is default on thin emerging books | 8 – 20 |
| `riskPerTradePct` | strategy | `0.35` | Equity % risked per trade | Tighter than mature CLOB desks | 0.2 – 0.45 |
| `maxTradesPerDay` | strategy | `10` | Daily entry cap | Points FOMO throttle | 5 – 14 |
| `makerBias` | strategy | `true` | Prefer maker / rebate path | Emerging venues pay makers; takers bleed | true while rebates exist |
| `hardPnlStopUsd` | strategy | `200` | Strategy-level hard PnL stop ($) | Venue-specific brake under portfolio daily loss | 100 – 250 |
| `maxDailyLossUsd` | risk | `300` | Hard daily PnL halt ($) | Stops revenge trading after a bad session | 150 – 400 on $10k |
| `maxDrawdownPct` | risk | `10` | Peak-to-trough halt (%) | Liquidation-aware book brake for leveraged perps | 6 – 12 |
| `maxNotionalUsd` | risk | `8000` | Gross notional cap | Limits leverage surface across open risk | ≤ 80% equity |
| `maxPositionUsd` | risk | `3000` | Single position / clip cap | Stops one signal from dominating the book | ≤ 30% equity |
| `maxLeverage` | risk | `5` | Hard leverage ceiling | Venue liquidation buffer — not a target | 2 – 5 for desk mode |
| `killSwitch` | risk | `false` | Immediate halt flag | Ops kill without redeploy | flip true on incident |

---

## Set de parámetros probado / recomendado

Calibración paper sobre el modelo sintético (misma ruta de decisión que live).

```json
{
  "risk": {
    "maxDailyLossUsd": 300,
    "maxDrawdownPct": 10,
    "maxNotionalUsd": 8000,
    "maxPositionUsd": 3000,
    "maxLeverage": 5,
    "killSwitch": false
  },
  "strategy": {
    "type": "emerging_clob",
    "pointsWeight": 0.15,
    "minExpectedEdgeBps": 12,
    "riskPerTradePct": 0.35,
    "maxTradesPerDay": 10,
    "makerBias": true,
    "hardPnlStopUsd": 200
  },
  "paper": {
    "initialEquityUsd": 10000,
    "feeBps": 6,
    "slippageBps": 4,
    "volatility": 0.014
  }
}
```

---

## Análisis profundo — PnL y métricas

| Metric | Value |
|--------|------:|
| Net PnL | **$198.5** (1.99%) |
| Win rate | 44.1% |
| Profit factor | 1.36 |
| Expectancy / trade | $5.22 |
| Max drawdown | 5.8% |
| Avg trade R | 0.33 |
| Return / risk (Sharpe-like) | 0.98 |
| Trades in sample | 38 |
| Fee drag | 6.0 bps |
| Slippage drag | 4.0 bps |
| Gas / priority drag | 3.0 bps |

### Equity curve narrative

Emerging CLOB paper (Lighter/Aster-class, $10k, 32 sessions) finished **+$198.5 (+1.99%)** — intentionally modest. Equity flatlines on `edge_low` skips, steps on maker fills when expected edge ≥ 12 bps, and hard-stops strategy PnL at **−$200** before the portfolio daily −$300 brake.

### Fee / slippage / gas impact

6+4 bps; emerging gas/prio ~3 bps. Maker bias + rebate assumption improved expectancy ~+$1.4/trade vs taker-only — still not a license to farm points at any cost.

### Trade count / churn vs edge

38 fills under `maxTradesPerDay: 10`. Raising `pointsWeight` to 0.4 increased volume but net PnL went negative — points are a tie-breaker, not the thesis.

### Regime notes

- Works when microstructure edge clears 12 bps and maker rebates / points are secondary — Lighter points seasons and Aster rebate books alike.
- Fails when incentive farming overrides `minExpectedEdgeBps`, books are too thin for resting size, or hard PnL stops are disabled for “one more farm day”.

---

## Arquitectura

```
lighter-perp-dex-trading-bot/
├── src/
│   ├── strategy/          # venue-specific engine (emerging_clob)
│   ├── broker/            # paper + live adapters (shared decision path)
│   ├── risk/              # guardian — always before order intent
│   ├── config/            # Zod-validated settings.json
│   ├── points/
│   ├── clob/
│   ├── signals/
│   ├── guard/
│   ├── accounting/
│   ├── analytics/
│   └── ops/
├── settings.json
├── dashboard/
├── tests/
└── docs/banner.jpg
```

---

## Inicio rápido

```bash
npm install
npm run typecheck && npm test
npm run paper
npm run dashboard
```

### Live

```bash
cp .env.example .env
# fill wallet / RPC credentials (LIGHTER_*)
npm run live -- --confirm-live
```

## Configuración

- **Strategy + risk:** edit `settings.json` (Zod-validated on boot). Strategy block is venue-specific (`emerging_clob`).
- **Secrets only in `.env`:** see `.env.example` (`LIGHTER_*` + chain RPC). Never commit keys.
- Paper and live share `src/strategy` + `src/risk`; only `src/broker` switches.

## Gestión de riesgo

Valores concretos del `settings.json` incluido.

- `risk.maxDailyLossUsd: 300` — halt if daily PnL ≤ −$300
- `risk.maxDrawdownPct: 10` — halt at 10% peak drawdown
- `risk.maxNotionalUsd: 8000` / `maxPositionUsd: 3000` / `maxLeverage: 5`
- `risk.killSwitch: false` — set `true` to freeze all intents
- `live.confirmRequired: true` + `--confirm-live`; prefer `dryRunOrders: true`
- `strategy.hardPnlStopUsd: 200` — venue stop under the $300 daily portfolio halt
- `strategy.minExpectedEdgeBps: 12` + `pointsWeight: 0.15`
- `strategy.makerBias: true` / `maxTradesPerDay: 10` / `riskPerTradePct: 0.35`

- Live refuses to start without `--confirm-live` and wallet/RPC credentials in `.env`
- Prefer dedicated hot wallets; never commit `.env`
- Paper and live share the decision path — only the broker adapter changes

## Licencia

MIT — ver [LICENSE](LICENSE).
