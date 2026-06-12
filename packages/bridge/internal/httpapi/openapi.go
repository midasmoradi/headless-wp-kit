package httpapi

import (
	"net/http"
)

func (h *Handlers) OpenAPI(w http.ResponseWriter, r *http.Request) {
	spec := map[string]any{
		"openapi": "3.0.3",
		"info": map[string]string{
			"title":   "Headless WP Bridge",
			"version": "1.0.0",
		},
		"paths": map[string]any{
			"/health": map[string]any{
				"get": map[string]any{"summary": "Health check", "responses": map[string]any{"200": map[string]string{"description": "OK"}}},
			},
			"/v1/feed": map[string]any{
				"get": map[string]any{"summary": "Unified multi-source feed", "responses": map[string]any{"200": map[string]string{"description": "Feed JSON"}}},
			},
			"/v1/source/{source}/{path}": map[string]any{
				"get": map[string]any{"summary": "Proxy cached upstream source", "responses": map[string]any{"200": map[string]string{"description": "Upstream JSON"}}},
			},
			"/v1/cache": map[string]any{
				"delete": map[string]any{"summary": "Purge cache", "responses": map[string]any{"200": map[string]string{"description": "Purged"}}},
			},
		},
	}
	writeJSON(w, http.StatusOK, spec)
}
