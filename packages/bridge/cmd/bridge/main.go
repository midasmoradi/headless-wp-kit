package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"github.com/midasmoradi/headless-wp-bridge/internal/bridge"
	"github.com/midasmoradi/headless-wp-bridge/internal/cache"
	"github.com/midasmoradi/headless-wp-bridge/internal/config"
	"github.com/midasmoradi/headless-wp-bridge/internal/httpapi"
	"github.com/midasmoradi/headless-wp-bridge/internal/source"
)

func main() {
	cfg := config.Load()

	store := cache.NewMemoryStore()
	service := bridge.NewService(
		store,
		cfg.CacheTTL,
		source.NewGraphQLSource(cfg.WPGraphQLURL),
		source.NewRestSource(cfg.WPRestURL),
		source.NewExternalSource(cfg.ExternalAPIURL),
	)

	handlers := httpapi.NewHandlers(service, cfg.APIKey)
	server := httpapi.NewServer(cfg, handlers)

	go func() {
		log.Printf("bridge listening on %s", cfg.Addr)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server error: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop

	ctx, cancel := context.WithTimeout(context.Background(), cfg.ShutdownTimeout)
	defer cancel()

	log.Println("shutting down bridge...")
	if err := server.Shutdown(ctx); err != nil {
		log.Fatalf("shutdown error: %v", err)
	}
}
