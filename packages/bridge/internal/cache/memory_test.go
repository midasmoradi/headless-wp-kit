package cache

import (
	"testing"
	"time"
)

func TestMemoryStoreSetGet(t *testing.T) {
	store := NewMemoryStore()
	store.Set("feed", []byte(`{"ok":true}`), time.Minute)

	data, ok := store.Get("feed")
	if !ok {
		t.Fatal("expected cache hit")
	}
	if string(data) != `{"ok":true}` {
		t.Fatalf("unexpected payload: %s", string(data))
	}

	stats := store.Stats()
	if stats.Hits != 1 {
		t.Fatalf("expected 1 hit, got %d", stats.Hits)
	}
}

func TestMemoryStoreExpiry(t *testing.T) {
	store := NewMemoryStore()
	store.Set("temp", []byte("x"), time.Millisecond)

	time.Sleep(2 * time.Millisecond)

	if _, ok := store.Get("temp"); ok {
		t.Fatal("expected expired entry to miss")
	}
}
