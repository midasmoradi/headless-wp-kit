package bridge

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/midasmoradi/headless-wp-bridge/internal/cache"
	"github.com/midasmoradi/headless-wp-bridge/internal/source"
)

// Service unifies upstream data sources behind a cache-aware API.
type Service struct {
	cache   cache.Store
	ttl     time.Duration
	sources map[string]source.Client
}

// NewService wires source clients and cache settings.
func NewService(store cache.Store, ttl time.Duration, clients ...source.Client) *Service {
	registry := make(map[string]source.Client, len(clients))
	for _, client := range clients {
		registry[client.Name()] = client
	}
	return &Service{cache: store, ttl: ttl, sources: registry}
}

// CachedFetch returns a cached upstream payload, refreshing on miss.
func (s *Service) CachedFetch(ctx context.Context, sourceName, path string) ([]byte, bool, error) {
	key := fmt.Sprintf("%s:%s", sourceName, path)

	if cached, ok := s.cache.Get(key); ok {
		return cached, true, nil
	}

	client, ok := s.sources[sourceName]
	if !ok {
		return nil, false, fmt.Errorf("unknown source: %s", sourceName)
	}

	payload, err := client.Fetch(ctx, path)
	if err != nil {
		return nil, false, err
	}

	s.cache.Set(key, payload, s.ttl)
	return payload, false, nil
}

// UnifiedFeed merges WordPress GraphQL posts, REST site metadata, and external enrichment.
func (s *Service) UnifiedFeed(ctx context.Context) (map[string]any, error) {
	postsRaw, postsCached, err := s.CachedFetch(ctx, "wpgraphql", "posts")
	if err != nil {
		return nil, fmt.Errorf("graphql posts: %w", err)
	}

	categoriesRaw, categoriesCached, err := s.CachedFetch(ctx, "wprest", "categories?per_page=10")
	if err != nil {
		return nil, fmt.Errorf("rest categories: %w", err)
	}

	externalRaw, externalCached, err := s.CachedFetch(ctx, "external", "posts/1")
	if err != nil {
		return nil, fmt.Errorf("external enrichment: %w", err)
	}

	var posts any
	var categories any
	var external any

	if err := json.Unmarshal(postsRaw, &posts); err != nil {
		return nil, err
	}
	if err := json.Unmarshal(categoriesRaw, &categories); err != nil {
		return nil, err
	}
	if err := json.Unmarshal(externalRaw, &external); err != nil {
		return nil, err
	}

	return map[string]any{
		"wordpress": map[string]any{
			"posts":      posts,
			"categories": categories,
		},
		"enrichment": external,
		"meta": map[string]any{
			"cached": map[string]bool{
				"posts":      postsCached,
				"categories": categoriesCached,
				"external":   externalCached,
			},
			"sources": []string{"wpgraphql", "wprest", "external"},
			"ttl_sec": int(s.ttl.Seconds()),
		},
	}, nil
}

// Health checks all upstream providers.
func (s *Service) Health(ctx context.Context) []source.Health {
	results := make([]source.Health, 0, len(s.sources))
	for _, client := range s.sources {
		results = append(results, client.Health(ctx))
	}
	return results
}

// CacheStats returns cache telemetry.
func (s *Service) CacheStats() cache.Stats {
	return s.cache.Stats()
}

// PurgeCache clears all cached entries.
func (s *Service) PurgeCache() {
	s.cache.Flush()
}
