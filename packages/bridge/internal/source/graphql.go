package source

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/midasmoradi/headless-wp-bridge/internal/ctxkeys"
)

// GraphQLSource reads content from a WPGraphQL endpoint.
type GraphQLSource struct {
	name    string
	url     string
	client  *http.Client
	circuit *CircuitBreaker
	queries map[string]string
}

// NewGraphQLSource configures the WordPress GraphQL adapter.
func NewGraphQLSource(url string) *GraphQLSource {
	return &GraphQLSource{
		name: "wpgraphql",
		url:  url,
		client: &http.Client{Timeout: 12 * time.Second},
		circuit: NewCircuitBreaker(5, 30*time.Second),
		queries: map[string]string{
			"posts": `query Posts { posts(first: 10, where: { status: PUBLISH }) { nodes { title slug date excerpt } } }`,
			"pages": `query Pages { pages(first: 10, where: { status: PUBLISH }) { nodes { title slug } } }`,
		},
	}
}

func (g *GraphQLSource) Name() string { return g.name }

func (g *GraphQLSource) Fetch(ctx context.Context, path string) ([]byte, error) {
	if !g.circuit.Allow() {
		return nil, fmt.Errorf("graphql circuit open")
	}

	query, ok := g.queries[path]
	if !ok {
		return nil, fmt.Errorf("unknown graphql path: %s", path)
	}

	body, err := json.Marshal(map[string]string{"query": query})
	if err != nil {
		return nil, err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, g.url, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	if auth, ok := ctx.Value(ctxkeys.Authorization).(string); ok && auth != "" {
		req.Header.Set("Authorization", auth)
	}

	resp, err := g.client.Do(req)
	if err != nil {
		g.circuit.RecordFailure()
		return nil, err
	}
	defer resp.Body.Close()

	payload, err := io.ReadAll(resp.Body)
	if err != nil {
		g.circuit.RecordFailure()
		return nil, err
	}
	if resp.StatusCode >= 400 {
		g.circuit.RecordFailure()
		return nil, fmt.Errorf("graphql status %d: %s", resp.StatusCode, string(payload))
	}
	g.circuit.RecordSuccess()
	return payload, nil
}

func (g *GraphQLSource) Health(ctx context.Context) Health {
	body, err := json.Marshal(map[string]string{
		"query": `{ generalSettings { title } }`,
	})
	if err != nil {
		return Health{Name: g.name, Healthy: false, Detail: err.Error()}
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, g.url, bytes.NewReader(body))
	if err != nil {
		return Health{Name: g.name, Healthy: false, Detail: err.Error()}
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := g.client.Do(req)
	if err != nil {
		return Health{Name: g.name, Healthy: false, Detail: err.Error()}
	}
	defer resp.Body.Close()

	if resp.StatusCode >= 400 {
		return Health{Name: g.name, Healthy: false, Detail: fmt.Sprintf("status %d", resp.StatusCode)}
	}
	return Health{Name: g.name, Healthy: true}
}
