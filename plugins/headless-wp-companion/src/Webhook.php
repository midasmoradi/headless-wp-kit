<?php
/**
 * ISR revalidation webhooks on content changes.
 *
 * @package HeadlessWPCompanion
 */

declare(strict_types=1);

namespace HWPC;

final class Webhook {

	public function register(): void {
		add_action( 'save_post', [ $this, 'on_save_post' ], 20, 1 );
		add_action( 'created_term', [ $this, 'on_term_change' ], 10, 3 );
		add_action( 'edited_term', [ $this, 'on_term_change' ], 10, 3 );
	}

	public function on_save_post( int $post_id ): void {
		if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}

		$post = get_post( $post_id );
		if ( ! $post || 'publish' !== $post->post_status ) {
			return;
		}

		$paths = [ '/', '/posts', '/search' ];

		if ( 'post' === $post->post_type ) {
			$paths[] = '/posts/' . $post->post_name;
			$author  = get_userdata( (int) $post->post_author );
			if ( $author && $author->user_nicename ) {
				$paths[] = '/author/' . $author->user_nicename;
			}
			$terms = get_the_terms( $post_id, 'category' );
			if ( is_array( $terms ) ) {
				foreach ( $terms as $term ) {
					$paths[] = '/category/' . $term->slug;
				}
			}
		}

		if ( 'page' === $post->post_type ) {
			$paths[] = '/' . $post->post_name;
		}

		$this->dispatch( array_values( array_unique( $paths ) ) );
	}

	public function on_term_change( int $term_id, int $tt_id, string $taxonomy ): void {
		if ( 'category' !== $taxonomy ) {
			return;
		}
		$term = get_term( $term_id, $taxonomy );
		if ( $term && ! is_wp_error( $term ) ) {
			$this->dispatch( [ '/category/' . $term->slug, '/posts' ] );
		}
	}

	/** @param array<int, string> $paths */
	private function dispatch( array $paths ): void {
		$frontend = defined( 'HEADLESS_FRONTEND_URL' ) ? HEADLESS_FRONTEND_URL : (string) get_option( 'hwpc_frontend_url', '' );
		$secret   = defined( 'HEADLESS_REVALIDATE_SECRET' ) ? HEADLESS_REVALIDATE_SECRET : (string) get_option( 'hwpc_revalidate_secret', '' );

		if ( ! $frontend || ! $secret ) {
			return;
		}

		wp_remote_post(
			trailingslashit( $frontend ) . 'api/revalidate',
			[
				'timeout' => 8,
				'headers' => [
					'Content-Type'      => 'application/json',
					'X-Headless-Secret' => $secret,
				],
				'body'    => wp_json_encode( [ 'paths' => $paths ] ),
			]
		);
	}
}
