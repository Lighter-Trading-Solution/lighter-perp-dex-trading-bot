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
  <img alt="License" src="https://img.shields.io/badge/License-MIT-yellow.svg" />
</p>

<p align="center">
  语言: [English](README.md) · **中文** · [Deutsch](README.de.md) · [Español](README.es.md)
</p>

> **搜索关键词:** lighter dex bot · lighter perpetual trading · hyperliquid rival bot · emerging perp DEX

---

## 项目工作流

克隆 → 配置 → 模拟 → 凭证 → 实盘。风控始终开启。

```mermaid
flowchart LR
  A[克隆仓库] --> B[npm install]
  B --> C[编辑 settings.json]
  C --> D[typecheck + test]
  D --> E[npm run paper]
  E --> F{模拟可接受？}
  F -->|是| G[填写 .env]
  F -->|调参| C
  G --> H[npm run live --confirm-live]
  H --> I[监控 / 风控]
  I -->|限额| J[熔断]
```

| | |
|--|--|
| `npm run paper` | 先跑模拟盘 — 模拟无需私钥 |
| `npm run live` | 需要 `--confirm-live` 与场所凭证 |

---

## 平台契合点

| | |
|--|--|
| 场所 | lighter |
| 链 | Emerging L2 / appchain |
| 模型 | CLOB rival to Hyperliquid |
| 优势定位 | 新兴 Hyperliquid 竞品 — 积分感知成交量与硬 PnL 刹车 |
| 执行 | 模拟盘 + 实盘场所适配器（确认闸门） |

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

### 优势出现的条件
**适合：** 有真实双边流的激励季，maker 返佣或积分能改善净 bps，且非长期缺乏流动性。

### 何时失效
**失效：** 积分规则突变、盘口过薄、maker 被逆向选择、硬止损过紧被噪音日日打断。

### 关键参数（`settings.json`）
- `minExpectedEdgeBps`
- `pointsWeight`
- `makerBias`, `maxTradesPerDay`, `riskPerTradePct`
- `hardPnlStopUsd`
- `risk.*`

### 策略特有风险提示
- 激励 APY 是营销；薄盘口逆向选择才是真成本。
- API/链成熟度风险更高。
- 按爆仓距离与硬止损定仓，不为积分放大。


---

## 策略流程图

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

## 架构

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

## 快速开始

```bash
cd lighter-perp-dex-trading-bot
npm install
npm run typecheck
npm test
npm run paper
```

### 实盘

```bash
cp .env.example .env
# set LIGHTER_* credentials for live
npm run live
```

---

## 配置

`settings.json` — strategy + risk + paper/live flags.  
`.env` — secrets only (see `.env.example`).

---

## 风险与安全

- Live refuses without `--confirm-live` and venue credentials
- Prefer `live.dryRunOrders: true` until proven
- Never enable withdrawal / transfer permissions on trading keys
- Daily loss / drawdown / notional / leverage caps + kill switch
- On-chain: gas, RPC, sequencer, and smart-contract risk apply

---

## 免责声明

MIT 教育软件 — **不构成投资建议**。永续 DEX / 链上交易可能导致本金全部损失，含智能合约与爆仓风险。

## 许可证

MIT — 见 [LICENSE](LICENSE)。
