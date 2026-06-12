package cache

import (
	"sync"
	"sync/atomic"
	"time"
)

// MemoryStore is a thread-safe TTL cache for bridge responses.
type MemoryStore struct {
	mu      sync.RWMutex
	items   map[string]Entry
	hits    atomic.Uint64
	misses  atomic.Uint64
}

// NewMemoryStore creates an empty in-memory cache.
func NewMemoryStore() *MemoryStore {
	return &MemoryStore{items: make(map[string]Entry)}
}

func (m *MemoryStore) Get(key string) ([]byte, bool) {
	m.mu.RLock()
	entry, ok := m.items[key]
	m.mu.RUnlock()

	if !ok || time.Now().After(entry.ExpiresAt) {
		if ok {
			m.Delete(key)
		}
		m.misses.Add(1)
		return nil, false
	}

	m.hits.Add(1)
	return entry.Data, true
}

func (m *MemoryStore) Set(key string, value []byte, ttl time.Duration) {
	m.mu.Lock()
	defer m.mu.Unlock()

	m.items[key] = Entry{
		Data:      append([]byte(nil), value...),
		ExpiresAt: time.Now().Add(ttl),
	}
}

func (m *MemoryStore) Delete(key string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	delete(m.items, key)
}

func (m *MemoryStore) Flush() {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.items = make(map[string]Entry)
}

func (m *MemoryStore) Stats() Stats {
	m.mu.RLock()
	defer m.mu.RUnlock()

	hits := m.hits.Load()
	misses := m.misses.Load()
	total := hits + misses
	hitRate := 0.0
	if total > 0 {
		hitRate = float64(hits) / float64(total)
	}

	return Stats{
		Hits:    hits,
		Misses:  misses,
		Entries: len(m.items),
		HitRate: hitRate,
	}
}
