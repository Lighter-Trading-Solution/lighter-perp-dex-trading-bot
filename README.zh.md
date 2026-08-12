<p align="center">
  <img src="docs/banner.jpg" alt="Lighter 永续 DEX 交易机器人" width="100%" />
</p>

# Lighter 永续 DEX 交易机器人

<p align="center">
  <strong>新兴 Hyperliquid 竞品 — 积分感知成交量与硬 PnL 刹车</strong><br/>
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
  语言: [English](README.md) · **中文** · [Deutsch](README.de.md) · [Español](README.es.md)
</p>

> **搜索关键词:** lighter dex bot · lighter perpetual trading · hyperliquid rival bot · emerging perp DEX

---

## 项目工作流

克隆 → 配置 → 模拟 → 凭证 → 实盘。任何下单意图前风控始终开启。

```mermaid
flowchart LR
  A[克隆仓库] --> B[npm install]
  B --> C[编辑 settings.json]
  C --> D[typecheck + test]
  D --> E[npm run paper]
  E --> F{模拟是否 OK?}
  F -->|是| G[填写 .env]
  F -->|调参| C
  G --> H[npm run live --confirm-live]
  H --> I[监控 / 风控]
  I -->|触发限额| J[停止]
```

| | |
|--|--|
| `npm run paper` | 先模拟 — 无需密钥 |
| `npm run dashboard` | 打开本地分析仪表盘（静态） |
| `npm run live` | 需要 `--confirm-live` + 钱包/RPC 凭证 |

---

## 平台契合

| | |
|--|--|
| Venue | lighter |
| Chain | Emerging L2 / appchain |
| Model | CLOB rival to Hyperliquid |
| Symbol | BTC |
| Edge | 新兴 Hyperliquid 竞品 — 积分感知成交量与硬 PnL 刹车 |
| Unique modules | `points/`, `clob/`, `signals/`, `guard/` |

---

## 交易策略

新兴 Hyperliquid 竞品（Lighter、Aster 等）在**积分、返佣与较薄微观结构**上竞争。本机器人仅在费用/返佣后的**预期优势 bps** 超过硬门槛时交易，可用**积分权重**提升评分，启用 maker 偏好，并强制**硬 PnL 止损**——激励农耕不得超过风险资本。

### 如何运作
- **优势过滤** — 建模费用/滑点/返佣后，预期优势 ≥ `minExpectedEdgeBps`。
- **积分叠加** — `pointsWeight` 混入评分（不覆盖风控）。
- **Maker 偏好** — 启用时挂单以获取返佣/降低吃单损耗。
- **交易预算** — `maxTradesPerDay` + 风险比例定仓。
- **硬 PnL 止损** — 会话盈亏 ≤ `-hardPnlStopUsd` 时平仓/停开。
- **Guard 模块** — 新兴场所额外运营护栏。

### 何时有效
**适合：** 有真实双边流的激励季，maker 返佣或积分能改善净 bps，且非长期缺乏流动性。

### 何时失效
**失效：** 积分规则突变、盘口过薄、maker 被逆向选择、硬止损过紧被噪音日日打断。

### 关键参数
- `minExpectedEdgeBps`
- `pointsWeight`
- `makerBias`, `maxTradesPerDay`, `riskPerTradePct`
- `hardPnlStopUsd`
- `risk.*`

### 策略风险
- 激励 APY 是营销；薄盘口逆向选择才是真成本。
- API/链成熟度风险更高。
- 按爆仓距离与硬止损定仓，不为积分放大。


---

## 策略流程图

Signal → filters → sizing → risk → paper/live → exit:

```mermaid
flowchart TD
  S[微观结构 + 激励] --> E{优势 ≥ 最小 bps?}
  E -->|否| H[跳过]
  E -->|是| P[+ 积分权重]
  P --> M{Maker 偏好?}
  M -->|是| Mk[挂单]
  M -->|否| Tk[吃单]
  Mk --> G[硬 PnL 止损 + 风控]
  Tk --> G
  G -->|通过| X[模拟 / 新兴实盘]
  G -->|止损| Halt[熔断]
```

---

## 策略数学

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

### 边缘曲线图

```mermaid
xychart-beta
    title "Net PnL vs pointsWeight (conceptual)"
    x-axis ["0.00", "0.10", "0.15", "0.30", "0.50"]
    y-axis "Indexed net PnL" -20 --> 120
    bar [85, 96, 100, 55, -10]
    line [80, 94, 100, 50, -15]
```

*Points as tie-breaker ($w=0.15$) help; overweighting points for farming flips expectancy negative.*

### 含义

- `hardPnlStopUsd` is a venue-level brake — do not disable it to chase seasons.
- Maker bias matters while rebates / points reward resting liquidity.


---

## 参数说明表

下表与 `settings.json` 一一对应。策略参数定义优势，风控参数是硬刹车。

| 参数 | 位置 | 默认值 | 含义 | 为何重要 | 典型安全区间 |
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

## 已测试 / 推荐参数集

基于内置合成行情的模拟台校准（与实盘同一决策路径）。作为起点，再按 RPC 与仓位微调。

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

## 深度分析 — 盈亏与交易指标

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

## 架构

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

## 快速开始

```bash
npm install
npm run typecheck && npm test
npm run paper
npm run dashboard
```

### 实盘

```bash
cp .env.example .env
# fill wallet / RPC credentials (LIGHTER_*)
npm run live -- --confirm-live
```

## 配置

- **Strategy + risk:** edit `settings.json` (Zod-validated on boot). Strategy block is venue-specific (`emerging_clob`).
- **Secrets only in `.env`:** see `.env.example` (`LIGHTER_*` + chain RPC). Never commit keys.
- Paper and live share `src/strategy` + `src/risk`; only `src/broker` switches.

## 风险管理

以下为随仓库附带的 `settings.json` 实数值。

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

## 许可证

MIT — 见 [LICENSE](LICENSE)。
