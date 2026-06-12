<?php
/**
 * ACF field groups exposed to WPGraphQL.
 *
 * @package HeadlessWPCompanion
 */

declare(strict_types=1);

namespace HWPC;

final class AcfFields {

	public function register(): void {
		add_action( 'acf/init', [ $this, 'register_groups' ] );
		add_filter( 'acf/settings/save_json', static fn(): string => HWPC_DIR . 'acf-json' );
		add_filter(
			'acf/settings/load_json',
			static function ( array $paths ): array {
				$paths[] = HWPC_DIR . 'acf-json';
				return $paths;
			}
		);
	}

	public function register_groups(): void {
		if ( ! function_exists( 'acf_add_local_field_group' ) ) {
			return;
		}

		acf_add_local_field_group(
			[
				'key'                => 'group_hwpc_post',
				'title'              => 'Headless Post Fields',
				'show_in_graphql'    => 1,
				'graphql_field_name' => 'headlessFields',
				'fields'             => [
					[
						'key'   => 'field_hwpc_subtitle',
						'label' => 'Subtitle',
						'name'  => 'subtitle',
						'type'  => 'text',
					],
					[
						'key'   => 'field_hwpc_reading_time',
						'label' => 'Reading Time (min)',
						'name'  => 'reading_time',
						'type'  => 'number',
						'min'   => 1,
					],
					[
						'key'   => 'field_hwpc_seo_title',
						'label' => 'SEO Title',
						'name'  => 'seo_title',
						'type'  => 'text',
					],
					[
						'key'   => 'field_hwpc_seo_description',
						'label' => 'SEO Description',
						'name'  => 'seo_description',
						'type'  => 'textarea',
						'rows'  => 3,
					],
					[
						'key'   => 'field_hwpc_og_image',
						'label' => 'OG Image URL',
						'name'  => 'og_image',
						'type'  => 'url',
					],
				],
				'location'           => [
					[
						[
							'param'    => 'post_type',
							'operator' => '==',
							'value'    => 'post',
						],
					],
				],
			]
		);

		acf_add_local_field_group(
			[
				'key'                => 'group_hwpc_page',
				'title'              => 'Headless Page Fields',
				'show_in_graphql'    => 1,
				'graphql_field_name' => 'headlessFields',
				'fields'             => [
					[
						'key'   => 'field_hwpc_hero_title',
						'label' => 'Hero Title',
						'name'  => 'hero_title',
						'type'  => 'text',
					],
					[
						'key'   => 'field_hwpc_hero_subtitle',
						'label' => 'Hero Subtitle',
						'name'  => 'hero_subtitle',
						'type'  => 'textarea',
						'rows'  => 2,
					],
				],
				'location'           => [
					[
						[
							'param'    => 'post_type',
							'operator' => '==',
							'value'    => 'page',
						],
					],
				],
			]
		);
	}
}
