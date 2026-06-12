package httpapi

import (
	"encoding/json"
	"net/http"

	"github.com/midasmoradi/headless-wp-bridge/internal/bridge"
)

// Handlers exposes the bridge API.
type Handlers struct {
	bridge *bridge.Service
	apiKey string
}

// NewHandlers creates HTTP handlers for the bridge service.
func NewHandlers(service *bridge.Service, apiKey string) *Handlers {
	return &Handlers{bridge: service, apiKey: apiKey}
}

func (h *Handlers) Health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"status": "ok",
		"cache":  h.bridge.CacheStats(),
		"upstream": h.bridge.Health(r.Context()),
	})
}

func (h *Handlers) UnifiedFeed(w http.ResponseWriter, r *http.Request) {
	feed, err := h.bridge.UnifiedFeed(r.Context())
	if err != nil {
		writeJSON(w, http.StatusBadGateway, map[string]string{"error": err.Error()})
		return
	}
	writeJSON(w, http.StatusOK, feed)
}

func (h *Handlers) SourceProxy(w http.ResponseWriter, r *http.Request) {
	sourceName := r.PathValue("source")
	path := r.PathValue("path")

	payload, cached, err := h.bridge.CachedFetch(r.Context(), sourceName, path)
	if err != nil {
		writeJSON(w, http.StatusBadGateway, map[string]string{"error": err.Error()})
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Cache", cacheHeader(cached))
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(payload)
}

func (h *Handlers) PurgeCache(w http.ResponseWriter, r *http.Request) {
	if r.Header.Get("X-Bridge-Key") != h.apiKey {
		writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "unauthorized"})
		return
	}

	h.bridge.PurgeCache()
	writeJSON(w, http.StatusOK, map[string]string{"status": "cache purged"})
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func cacheHeader(cached bool) string {
	if cached {
		return "HIT"
	}
	return "MISS"
}
