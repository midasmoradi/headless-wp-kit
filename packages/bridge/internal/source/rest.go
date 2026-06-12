package source

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/midasmoradi/headless-wp-bridge/internal/ctxkeys"
)

// RestSource reads content from the WordPress REST API.
type RestSource struct {
	name    string
	base    string
	client  *http.Client
	circuit *CircuitBreaker
}

// NewRestSource configures the WordPress REST adapter.
func NewRestSource(baseURL string) *RestSource {
	return &RestSource{
		name:    "wprest",
		base:    strings.TrimRight(baseURL, "/"),
		client:  &http.Client{Timeout: 12 * time.Second},
		circuit: NewCircuitBreaker(5, 30*time.Second),
	}
}

func (r *RestSource) Name() string { return r.name }

func (r *RestSource) Fetch(ctx context.Context, path string) ([]byte, error) {
	if !r.circuit.Allow() {
		return nil, fmt.Errorf("rest circuit open")
	}

	url := fmt.Sprintf("%s/%s", r.base, strings.TrimLeft(path, "/"))

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept", "application/json")
	if auth, ok := ctx.Value(ctxkeys.Authorization).(string); ok && auth != "" {
		req.Header.Set("Authorization", auth)
	}

	resp, err := r.client.Do(req)
	if err != nil {
		r.circuit.RecordFailure()
		return nil, err
	}
	defer resp.Body.Close()

	payload, err := io.ReadAll(resp.Body)
	if err != nil {
		r.circuit.RecordFailure()
		return nil, err
	}
	if resp.StatusCode >= 400 {
		r.circuit.RecordFailure()
		return nil, fmt.Errorf("rest status %d: %s", resp.StatusCode, string(payload))
	}
	r.circuit.RecordSuccess()
	return payload, nil
}

func (r *RestSource) Health(ctx context.Context) Health {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, r.base, nil)
	if err != nil {
		return Health{Name: r.name, Healthy: false, Detail: err.Error()}
	}

	resp, err := r.client.Do(req)
	if err != nil {
		return Health{Name: r.name, Healthy: false, Detail: err.Error()}
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		return Health{Name: r.name, Healthy: false, Detail: fmt.Sprintf("status %d", resp.StatusCode)}
	}
	return Health{Name: r.name, Healthy: true}
}
