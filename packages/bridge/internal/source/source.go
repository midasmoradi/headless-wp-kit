package source

import "context"

// Health reports upstream availability.
type Health struct {
	Name    string `json:"name"`
	Healthy bool   `json:"healthy"`
	Detail  string `json:"detail,omitempty"`
}

// Client fetches data from an upstream provider.
type Client interface {
	Name() string
	Fetch(ctx context.Context, path string) ([]byte, error)
	Health(ctx context.Context) Health
}
