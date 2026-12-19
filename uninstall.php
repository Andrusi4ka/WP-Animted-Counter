<?php
/**
 * Deleting the plugin under Plugins (not deactivating or updating it) tells the centre and clears the cached update
 * information. The counters stay in the database, as before: installing the plugin again brings them back.
 */
defined('WP_UNINSTALL_PLUGIN') || exit;

delete_site_transient('wpcunter_github_release');

require_once __DIR__ . '/beacon/load.php';
Relevant_Beacon_Loader::uninstall('wp-cunter');
