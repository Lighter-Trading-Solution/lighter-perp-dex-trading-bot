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
  Idiomas: [English](README.md) · [中文](README.zh.md) · [Deutsch](README.de.md) · **Español**
</p>

> **Palabras clave:** lighter dex bot · lighter perpetual trading · hyperliquid rival bot · emerging perp DEX

---

## Flujo del proyecto

Clonar → configurar → paper → credenciales → live. Riesgo siempre activo.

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
| `npm run paper` | Primero paper — sin claves privadas para simulación |
| `npm run live` | Requiere `--confirm-live` + credenciales del venue |

---

## Encaje con la plataforma

| | |
|--|--|
| Venue | lighter |
| Cadena | Emerging L2 / appchain |
| Modelo | CLOB rival to Hyperliquid |
| Edge | Emerging Hyperliquid rival — points-aware volume with hard PnL brakes |
| Ejecución | Simulador paper + adaptador live (con confirmación) |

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

### Cuándo aparece el edge
**Mejor régimen:** temporadas de incentivos con flujo bilateral real.

### Cuándo se rompe
**Falla cuando:** cambian reglas de puntos, libros finos, adverse selection maker, hard stop demasiado apretado.

### Parámetros clave (`settings.json`)
- `minExpectedEdgeBps`
- `pointsWeight`
- `makerBias`, `maxTradesPerDay`, `riskPerTradePct`
- `hardPnlStopUsd`
- `risk.*`

### Notas de riesgo de la estrategia
- APY de incentivos es marketing; adverse selection es el coste real.
- Mayor riesgo de madurez API/cadena.
- Nunca sizear por puntos.


---

## Diagrama de estrategia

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

## Arquitectura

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

## Inicio rápido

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

## Configuración

`settings.json` — strategy + risk + paper/live flags.  
`.env` — secrets only (see `.env.example`).

---

## Riesgo y seguridad

- Live refuses without `--confirm-live` and venue credentials
- Prefer `live.dryRunOrders: true` until proven
- Never enable withdrawal / transfer permissions on trading keys
- Daily loss / drawdown / notional / leverage caps + kill switch
- On-chain: gas, RPC, sequencer, and smart-contract risk apply

---

## Aviso legal

Software educativo MIT — **no es asesoramiento financiero**. El trading en perp DEX / on-chain puede causar pérdida total, incl. riesgo de contratos inteligentes y liquidación.

## Licencia

MIT — ver [LICENSE](LICENSE).
