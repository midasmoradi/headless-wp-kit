## Headless WP Kit v1.0.0

Monorepo release aligning with the headless-wp-kit proposal:

- **packages/bridge** — Go API with cache, JWT pass-through, rate limiting, circuit breaker, OpenAPI
- **packages/nextjs-starter** — posts, pages, author, category, search, ISR, SEO, RTL, dark mode
- **plugins/headless-wp-companion** — ACF fields, CORS, webhooks, GraphQL SEO
- **docker-compose.yml** — full local stack (WP + MySQL + bridge + Next.js)

```bash
cp .env.example .env
docker compose up --build
```
