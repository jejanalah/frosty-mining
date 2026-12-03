# FROSTY Mining — Telegram Mini App starter

A full-stack starter for a Telegram Mini App with a Next.js frontend, PostgreSQL/Prisma backend, server-validated Telegram WebApp authentication, mining sessions, reward ledger, and TON Connect wallet connection.

## Included
- Telegram `initData` HMAC validation on the server (never trust a client-supplied Telegram user ID).
- PostgreSQL schema for users, mining sessions, ledger entries, tasks, and task completions.
- Server-side mining session creation and claim validation.
- TON Connect UI wallet connection.
- Responsive icy-blue FROSTY dashboard.

## Important scope
This starter records **off-chain in-app mining points**. It does not mint or transfer real $FROSTY tokens. Real token payouts require a deployed TON jetton contract, a secure treasury/distributor design, audited contract code, and a separately implemented payout service. TON Connect connects a user's wallet; it does not by itself create a token or send rewards.

Daily tasks, referral bonuses, upgrade purchases, leaderboard, admin tools, anti-abuse/rate limiting, and on-chain payouts are extension points, not implemented production features in this starter.

## Requirements
- Node.js 20+
- PostgreSQL
- Telegram bot created with @BotFather
- Public HTTPS domain
- TON Connect manifest hosted at `/tonconnect-manifest.json`

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `TELEGRAM_BOT_TOKEN`, `NEXT_PUBLIC_APP_URL`, and `NEXT_PUBLIC_TON_MANIFEST_URL`.
3. Push the database schema:
   ```bash
   npm run db:push
   ```
4. Run locally:
   ```bash
   npm run dev
   ```
5. Deploy to a Node-compatible host with PostgreSQL. Set the same environment variables in the host dashboard.
6. Update `public/tonconnect-manifest.json` with the deployed HTTPS domain and a publicly accessible icon URL.
7. In BotFather, configure the bot's Main Mini App URL to the deployed HTTPS URL.

## Telegram setup
- Create a bot with @BotFather and copy its token into the server environment.
- Set the Mini App URL only after HTTPS deployment.
- The app must be opened inside Telegram for `Telegram.WebApp.initData` to be available.
- Do not disable signature validation in production.

## TON integration
- The wallet button uses TON Connect UI and the public manifest.
- Add the deployed jetton master address to `NEXT_PUBLIC_FROSTY_JETTON_MASTER` only after the token contract is deployed and verified.
- Before real payouts, implement server-side wallet ownership verification, payout queueing, idempotency keys, transaction monitoring, treasury controls, and rate limits.
- Never ask users for seed phrases or private keys.

## Mining economics
Set `MINING_RATE_PER_HOUR` and `MINING_SESSION_HOURS` in the server environment. The server controls the rate and session duration. These are demo game points, not guaranteed financial returns.

## Production checklist
- Use HTTPS only.
- Keep bot token and database credentials server-side.
- Add rate limiting and abuse detection to all write endpoints.
- Add Telegram `auth_date` freshness policy appropriate to your deployment.
- Add monitoring, backups, and database migrations.
- Audit reward logic and any smart contracts before handling value.
- Publish clear tokenomics, reward rules, privacy policy, and terms.
