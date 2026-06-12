package httpapi

import (
	"net/http"

	"github.com/midasmoradi/headless-wp-bridge/internal/config"
)

// NewServer registers bridge routes on an HTTP mux.
func NewServer(cfg config.Config, handlers *Handlers) *http.Server {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /health", handlers.Health)
	mux.HandleFunc("GET /openapi.json", handlers.OpenAPI)
	mux.HandleFunc("GET /v1/feed", handlers.UnifiedFeed)
	mux.HandleFunc("GET /v1/source/{source}/{path...}", handlers.SourceProxy)
	mux.HandleFunc("DELETE /v1/cache", handlers.PurgeCache)

	handler := withLogging(
		withCORS(cfg.CORSOrigin,
			withRateLimit(cfg.RateLimit, cfg.RateWindow,
				withJWTPassThrough(mux),
			),
		),
	)

	return &http.Server{
		Addr:         cfg.Addr,
		Handler:      handler,
		ReadTimeout:  cfg.ReadTimeout,
		WriteTimeout: cfg.WriteTimeout,
	}
}
