package httpapi

import (
	"context"
	"net/http"

	"github.com/midasmoradi/headless-wp-bridge/internal/ctxkeys"
)

func withJWTPassThrough(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if auth := r.Header.Get("Authorization"); auth != "" {
			r = r.WithContext(context.WithValue(r.Context(), ctxkeys.Authorization, auth))
		}
		next.ServeHTTP(w, r)
	})
}
