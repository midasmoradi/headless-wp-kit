package config

import (
	"os"
	"strconv"
	"time"
)

// Config holds runtime configuration from environment variables.
type Config struct {
	Addr              string
	CacheTTL          time.Duration
	WPGraphQLURL      string
	WPRestURL         string
	ExternalAPIURL    string
	APIKey            string
	CORSOrigin        string
	ReadTimeout       time.Duration
	WriteTimeout      time.Duration
	ShutdownTimeout   time.Duration
	RateLimit         int
	RateWindow        time.Duration
}

// Load reads configuration from the environment with sensible defaults.
func Load() Config {
	return Config{
		Addr:            getEnv("BRIDGE_ADDR", ":8081"),
		CacheTTL:        time.Duration(getEnvInt("CACHE_TTL_SECONDS", 120)) * time.Second,
		WPGraphQLURL:    getEnv("WP_GRAPHQL_URL", "http://localhost:8080/graphql"),
		WPRestURL:       getEnv("WP_REST_URL", "http://localhost:8080/wp-json/wp/v2"),
		ExternalAPIURL:  getEnv("EXTERNAL_API_URL", "https://jsonplaceholder.typicode.com"),
		APIKey:          getEnv("BRIDGE_API_KEY", "dev-bridge-key"),
		CORSOrigin:      getEnv("CORS_ORIGIN", "http://localhost:3000"),
		ReadTimeout:     time.Duration(getEnvInt("READ_TIMEOUT_SECONDS", 10)) * time.Second,
		WriteTimeout:    time.Duration(getEnvInt("WRITE_TIMEOUT_SECONDS", 30)) * time.Second,
		ShutdownTimeout: time.Duration(getEnvInt("SHUTDOWN_TIMEOUT_SECONDS", 10)) * time.Second,
		RateLimit:       getEnvInt("RATE_LIMIT", 120),
		RateWindow:      time.Minute,
	}
}

func getEnv(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	raw := os.Getenv(key)
	if raw == "" {
		return fallback
	}
	parsed, err := strconv.Atoi(raw)
	if err != nil {
		return fallback
	}
	return parsed
}
