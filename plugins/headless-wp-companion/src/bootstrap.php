<?php
/**
 * Plugin bootstrap.
 *
 * @package HeadlessWPCompanion
 */

declare(strict_types=1);

require_once HWPC_DIR . 'src/Cors.php';
require_once HWPC_DIR . 'src/AcfFields.php';
require_once HWPC_DIR . 'src/Webhook.php';
require_once HWPC_DIR . 'src/GraphqlSeo.php';
require_once HWPC_DIR . 'src/Admin/SettingsPage.php';

function hwpc_boot(): void {
	( new HWPC\Cors() )->register();
	( new HWPC\AcfFields() )->register();
	( new HWPC\Webhook() )->register();
	( new HWPC\GraphqlSeo() )->register();
	( new HWPC\Admin\SettingsPage() )->register();
}
