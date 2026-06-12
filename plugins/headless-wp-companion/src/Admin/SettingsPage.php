<?php
/**
 * Plugin settings page.
 *
 * @package HeadlessWPCompanion
 */

declare(strict_types=1);

namespace HWPC\Admin;

final class SettingsPage {

	public function register(): void {
		add_action( 'admin_menu', [ $this, 'add_menu' ] );
		add_action( 'admin_init', [ $this, 'register_settings' ] );
	}

	public function add_menu(): void {
		add_options_page(
			__( 'Headless WP Companion', 'headless-wp-companion' ),
			__( 'Headless WP', 'headless-wp-companion' ),
			'manage_options',
			'headless-wp-companion',
			[ $this, 'render' ]
		);
	}

	public function register_settings(): void {
		register_setting( 'hwpc_settings', 'hwpc_frontend_url', [ 'sanitize_callback' => 'esc_url_raw' ] );
		register_setting( 'hwpc_settings', 'hwpc_revalidate_secret', [ 'sanitize_callback' => 'sanitize_text_field' ] );
	}

	public function render(): void {
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'Headless WP Companion', 'headless-wp-companion' ); ?></h1>
			<form method="post" action="options.php">
				<?php settings_fields( 'hwpc_settings' ); ?>
				<table class="form-table">
					<tr>
						<th><label for="hwpc_frontend_url"><?php esc_html_e( 'Frontend URL', 'headless-wp-companion' ); ?></label></th>
						<td><input name="hwpc_frontend_url" id="hwpc_frontend_url" type="url" class="regular-text" value="<?php echo esc_attr( (string) get_option( 'hwpc_frontend_url', 'http://localhost:3000' ) ); ?>" /></td>
					</tr>
					<tr>
						<th><label for="hwpc_revalidate_secret"><?php esc_html_e( 'Revalidate Secret', 'headless-wp-companion' ); ?></label></th>
						<td><input name="hwpc_revalidate_secret" id="hwpc_revalidate_secret" type="text" class="regular-text" value="<?php echo esc_attr( (string) get_option( 'hwpc_revalidate_secret', '' ) ); ?>" /></td>
					</tr>
				</table>
				<?php submit_button(); ?>
			</form>
		</div>
		<?php
	}
}
