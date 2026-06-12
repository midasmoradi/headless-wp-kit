#!/bin/sh
set -eu

WP_PATH="/var/www/html"
WP_CLI="wp --path=$WP_PATH --allow-root"

echo "⏳ Waiting for WordPress..."
for i in $(seq 1 40); do
	if curl -sf "http://wordpress/wp-admin/install.php" >/dev/null 2>&1; then
		break
	fi
	sleep 3
done

if ! $WP_CLI core is-installed 2>/dev/null; then
	echo "📦 Installing WordPress..."
	$WP_CLI core install \
		--url="http://localhost:${WORDPRESS_PORT:-8080}" \
		--title="${WP_SITE_TITLE:-Headless Starter}" \
		--admin_user="${WP_ADMIN_USER:-admin}" \
		--admin_password="${WP_ADMIN_PASSWORD:-admin}" \
		--admin_email="${WP_ADMIN_EMAIL:-admin@example.com}" \
		--skip-email
fi

install_plugin() {
	SLUG="$1"
	URL="$2"
	if ! $WP_CLI plugin is-installed "$SLUG" 2>/dev/null; then
		echo "🔌 Installing $SLUG..."
		$WP_CLI plugin install "$URL" --activate
	else
		$WP_CLI plugin activate "$SLUG" 2>/dev/null || true
	fi
}

install_plugin wp-graphql "https://github.com/wp-graphql/wp-graphql/releases/download/v2.1.0/wp-graphql.zip"
install_plugin advanced-custom-fields "advanced-custom-fields"
install_plugin wpgraphql-acf "https://github.com/wp-graphql/wpgraphql-acf/releases/download/v2.4.1/wpgraphql-acf.zip"

if [ -d "$WP_PATH/wp-content/plugins/headless-wp-companion" ]; then
	echo "🔌 Activating headless-wp-companion..."
	$WP_CLI plugin activate headless-wp-companion 2>/dev/null || true
fi

$WP_CLI option update hwpc_frontend_url "${HEADLESS_FRONTEND_URL:-http://localhost:3000}"
$WP_CLI option update hwpc_revalidate_secret "${REVALIDATE_SECRET:-dev-secret-change-me}"

$WP_CLI rewrite structure '/%postname%/' --hard
$WP_CLI rewrite flush --hard
$WP_CLI option update blogdescription "Headless WP Kit — WordPress + Go Bridge + Next.js"

if [ "$($WP_CLI post list --post_type=post --format=count)" = "0" ]; then
	echo "📝 Seeding starter content..."
	$WP_CLI post create \
		--post_title="Hello from Headless WordPress" \
		--post_status=publish \
		--post_content="<p>Clone this starter, customize queries, and ship a decoupled site in hours — not weeks.</p>"
fi

echo "✅ Setup complete"
echo "   GraphQL → http://wordpress/graphql"
echo "   Admin   → http://localhost:${WORDPRESS_PORT:-8080}/wp-admin"
