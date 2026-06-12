package source

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

// ExternalSource demonstrates multi-source unification with a third-party API.
type ExternalSource struct {
	name    string
	base    string
	client  *http.Client
	circuit *CircuitBreaker
}

// NewExternalSource configures an auxiliary data provider.
func NewExternalSource(baseURL string) *ExternalSource {
	return &ExternalSource{
		name:    "external",
		base:    strings.TrimRight(baseURL, "/"),
		client:  &http.Client{Timeout: 10 * time.Second},
		circuit: NewCircuitBreaker(5, 30*time.Second),
	}
}

func (e *ExternalSource) Name() string { return e.name }

func (e *ExternalSource) Fetch(ctx context.Context, path string) ([]byte, error) {
	if !e.circuit.Allow() {
		return nil, fmt.Errorf("external circuit open")
	}

	url := fmt.Sprintf("%s/%s", e.base, strings.TrimLeft(path, "/"))

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}

	resp, err := e.client.Do(req)
	if err != nil {
		e.circuit.RecordFailure()
		return nil, err
	}
	defer resp.Body.Close()

	payload, err := io.ReadAll(resp.Body)
	if err != nil {
		e.circuit.RecordFailure()
		return nil, err
	}
	if resp.StatusCode >= 400 {
		e.circuit.RecordFailure()
		return nil, fmt.Errorf("external status %d", resp.StatusCode)
	}
	e.circuit.RecordSuccess()
	return payload, nil
}

func (e *ExternalSource) Health(ctx context.Context) Health {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, e.base+"/posts/1", nil)
	if err != nil {
		return Health{Name: e.name, Healthy: false, Detail: err.Error()}
	}

	resp, err := e.client.Do(req)
	if err != nil {
		return Health{Name: e.name, Healthy: false, Detail: err.Error()}
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		return Health{Name: e.name, Healthy: false, Detail: fmt.Sprintf("status %d", resp.StatusCode)}
	}
	return Health{Name: e.name, Healthy: true}
}
