package cache

import "time"

// Entry represents a cached payload with expiry metadata.
type Entry struct {
	Data      []byte
	ExpiresAt time.Time
}

// Stats exposes cache telemetry for observability endpoints.
type Stats struct {
	Hits      uint64 `json:"hits"`
	Misses    uint64 `json:"misses"`
	Entries   int    `json:"entries"`
	HitRate   float64 `json:"hit_rate"`
}

// Store defines the cache contract used by the bridge layer.
type Store interface {
	Get(key string) ([]byte, bool)
	Set(key string, value []byte, ttl time.Duration)
	Delete(key string)
	Flush()
	Stats() Stats
}
