<?php
/**
 * Plugin Name:       Headless WP Companion
 * Plugin URI:        https://github.com/midasmoradi/headless-wp-kit
 * Description:       WPGraphQL extensions, SEO meta, webhooks, and ISR revalidation for headless WordPress stacks.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      8.1
 * Author:            Midas Moradi
 * Author URI:        https://github.com/midasmoradi
 * License:           GPL-2.0-or-later
 * Text Domain:       headless-wp-companion
 *
 * @package HeadlessWPCompanion
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'HWPC_VERSION', '1.0.0' );
define( 'HWPC_FILE', __FILE__ );
define( 'HWPC_DIR', plugin_dir_path( __FILE__ ) );
define( 'HWPC_URL', plugin_dir_url( __FILE__ ) );

require_once HWPC_DIR . 'src/bootstrap.php';

add_action( 'plugins_loaded', 'hwpc_boot' );
