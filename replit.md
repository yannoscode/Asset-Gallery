# CoopLedger — MIABE Hackathon 2026 · Projet T-02

## Overview

CoopLedger is a blockchain-powered transparent governance platform for agricultural cooperatives in Togo (West Africa). Built for the MIABE Hackathon 2026.

**Cooperative:** Femmes Vaillantes d'Anié · Smart Contract: 0x4F92...86E2 (Sepolia Testnet)

## Artifacts

- **CoopLedger Dashboard** (`/`) — React web admin dashboard
- **CoopLedger Mobile** (`/mobile`) — Expo mobile app for cooperative members

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)

## Web Dashboard (`artifacts/coopledger-web`)

React + Vite app with full CoopLedger UI:

- **Dashboard** (`/`) — Solde coopératif 7,000,000 FCFA, live blockchain badge, vote en cours widget with countdown, commodity stocks (Riz, Maïs, Soja), market prices, expense donut chart, recent activity feed
- **Ledger** (`/ledger`) — Searchable/filterable transaction history with BLOCKCHAIN VERIFIED badges and tx hashes
- **Governance** (`/governance`) — Active vote proposals with real agricultural images, countdown timers, participation bars, OUI/NON voting
- **Members** (`/members`) — Cooperative member list with wallet addresses, add member modal
- **New Transaction** (`/add-transaction`) — Multi-step form simulating blockchain submission (confirm → sending → success with fake tx hash)

**Color palette:** Deep forest green `#1a6b3c`, warm cream `#f5f2eb`, amber `#d4a017`

## Mobile App (`artifacts/coopledger-mobile`)

Expo React Native app for cooperative members:

- **Accueil** — Solde hero card, live blockchain badge, vote en cours timer, stats, recent transactions
- **Registre** — Full transaction history with search and category filters
- **Gouvernance** — Vote proposals with real images, live countdown timers, OUI/NON voting with blockchain confirmation
- **Membres** — Smart contract info, treasurer card, member list with wallet addresses

## Demo Data

Realistic Togolese agricultural cooperative transactions, vote proposals (Étuveuse Riz, Tracteur John Deere, Engrais NPK), and 6 members.

## Blockchain Integration (for real deployment)

Follow `attached_assets/GUIDE_DEPLOIEMENT_.txt_1777690339845.md`:
1. Deploy `CoopLedger.sol` on Ethereum Sepolia via Remix IDE
2. Copy contract address → replace `0x4F92...86E2` in both apps
3. Connect MetaMask for transaction signing

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
