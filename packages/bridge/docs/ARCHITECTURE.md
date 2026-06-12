# Architecture Notes

## Design goals

1. **Single API surface** for multi-channel clients
2. **Source adapter pattern** — add Redis, Meilisearch, or CRM without touching handlers
3. **Cache-first reads** — reduce load on WordPress during traffic spikes
4. **Stdlib-only** — minimal operational footprint

## Extension: Redis cache

Replace `cache.NewMemoryStore()` with a Redis-backed `cache.Store` implementation. The bridge service depends only on the `cache.Store` interface.

## Extension: new source

```go
type CRMSource struct { ... }

func (c *CRMSource) Name() string { return "crm" }
func (c *CRMSource) Fetch(ctx context.Context, path string) ([]byte, error) { ... }
func (c *CRMSource) Health(ctx context.Context) source.Health { ... }
```

Register in `cmd/bridge/main.go` and compose inside `UnifiedFeed`.
