# Headless WP Kit

Monorepo toolkit for decoupled WordPress — **Go bridge**, **Next.js starter**, and **WordPress companion plugin**.

```mermaid
flowchart LR
  WP[WordPress + Companion] -->|WPGraphQL| Bridge[Go Bridge]
  WP -->|webhooks| Next[Next.js]
  Bridge -->|cached proxy| Next
  Next -->|ISR revalidate| WP
```

## Packages

| Path | Description |
|------|-------------|
| `packages/bridge` | Go API — unified feed, source proxy, cache, JWT pass-through, rate limit, circuit breaker, OpenAPI |
| `packages/nextjs-starter` | Next.js 14 App Router — posts, pages, author, category, search, SEO, RTL, dark mode |
| `plugins/headless-wp-companion` | WP plugin — ACF fields, CORS, ISR webhooks, GraphQL SEO |

## Quick Start

```bash
cp .env.example .env
docker compose up --build
```

| Service | URL |
|---------|-----|
| Next.js | http://localhost:3000 |
| WordPress | http://localhost:8080/wp-admin |
| GraphQL | http://localhost:8080/graphql |
| Bridge | http://localhost:8081/health |
| OpenAPI | http://localhost:8081/openapi.json |

Default WP admin: `admin` / `admin`

## Local Development

```bash
# Bridge tests
cd packages/bridge && go test ./...

# Next.js
cd packages/nextjs-starter
cp .env.example .env.local
npm install --registry https://registry.npmjs.org
npm run dev
```

## Environment

See [`.env.example`](.env.example). Key variables:

- `NEXT_PUBLIC_SITE_LOCALE` — `en`, `fa`, or `ar` (RTL for fa/ar)
- `REVALIDATE_SECRET` — shared between WP companion and Next.js `/api/revalidate`
- `BRIDGE_URL` — optional bridge health probe from Next.js home page

## Verify Stack

```powershell
.\scripts\verify-stack.ps1
```

## License

MIT — see [LICENSE](LICENSE).
