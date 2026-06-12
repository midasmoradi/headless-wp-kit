<?php
/**
 * CORS for decoupled frontends.
 *
 * @package HeadlessWPCompanion
 */

declare(strict_types=1);

namespace HWPC;

final class Cors {

	public function register(): void {
		add_action( 'init', [ $this, 'handle' ] );
	}

	public function handle(): void {
		$origin = defined( 'HEADLESS_FRONTEND_URL' ) ? HEADLESS_FRONTEND_URL : (string) get_option( 'hwpc_frontend_url', 'http://localhost:3000' );

		if ( isset( $_SERVER['HTTP_ORIGIN'] ) && $_SERVER['HTTP_ORIGIN'] === $origin ) {
			header( 'Access-Control-Allow-Origin: ' . esc_url_raw( $origin ) );
			header( 'Access-Control-Allow-Methods: GET, POST, OPTIONS' );
			header( 'Access-Control-Allow-Headers: Content-Type, Authorization, X-Headless-Secret' );
			header( 'Access-Control-Allow-Credentials: true' );
		}

		if ( 'OPTIONS' === ( $_SERVER['REQUEST_METHOD'] ?? '' ) ) {
			status_header( 200 );
			exit;
		}
	}
}
