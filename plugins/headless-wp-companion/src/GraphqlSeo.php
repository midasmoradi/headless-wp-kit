<?php
/**
 * GraphQL SEO and menu helpers.
 *
 * @package HeadlessWPCompanion
 */

declare(strict_types=1);

namespace HWPC;

final class GraphqlSeo {

	public function register(): void {
		add_action( 'graphql_register_types', [ $this, 'register_types' ] );
	}

	public function register_types(): void {
		if ( ! function_exists( 'register_graphql_field' ) ) {
			return;
		}

		register_graphql_field(
			'Post',
			'canonicalUrl',
			[
				'type'        => 'String',
				'description' => 'Canonical URL for the post',
				'resolve'     => static function ( $post ) {
					return get_permalink( $post->databaseId );
				},
			]
		);

		register_graphql_field(
			'RootQuery',
			'headlessKit',
			[
				'type'        => 'String',
				'description' => 'Headless WP Kit version marker',
				'resolve'     => static fn() => HWPC_VERSION,
			]
		);
	}
}
