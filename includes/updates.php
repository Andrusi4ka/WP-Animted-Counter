<?php
/** Updates use the release ZIP, whose root is the existing wp-cunter directory. */
defined('ABSPATH') || exit;

/** An update replaces the whole directory and would wipe a git working copy (its .git, work in progress). */
function wpcunter_is_working_copy() {
	return (bool) apply_filters('wpcunter_is_working_copy', file_exists(dirname(__DIR__) . '/.git'));
}

/**
 * The latest release, from the update.json it carries (scripts/build.cjs): a plain file. GitHub's API allows only 60
 * requests an hour from one server, too few for many sites with many plugins on it.
 */
function wpcunter_latest_release() {
	$cached = get_site_transient('wpcunter_github_release');
	if ($cached !== false) { return $cached; }
	// WordPress's own user agent names the site.
	$response = wp_remote_get('https://github.com/Andrusi4ka/WP-Animted-Counter/releases/latest/download/update.json', array('timeout'=>10, 'user-agent'=>'WP-Animated-Counter'));
	$release = array();
	if (!is_wp_error($response) && wp_remote_retrieve_response_code($response) === 200) {
		$data = json_decode(wp_remote_retrieve_body($response), true);
		if (is_array($data) && isset($data['version']) && is_string($data['version']) && preg_match('/^\d+\.\d+\.\d+$/D', $data['version'])) {
			$package = 'https://github.com/Andrusi4ka/WP-Animted-Counter/releases/download/v' . $data['version'] . '/wp-animated-counter-' . $data['version'] . '.zip';
			if (isset($data['download_url']) && $data['download_url'] === $package) {
				$release = array('version'=>$data['version'], 'package'=>$package);
				foreach (array('tested', 'changelog') as $key) { $release[$key] = isset($data[$key]) && is_string($data[$key]) ? $data[$key] : ''; }
			}
		}
	}
	// Briefly cache failures too, avoiding repeated requests when GitHub is unavailable.
	set_site_transient('wpcunter_github_release', $release, $release ? 6 * HOUR_IN_SECONDS : 5 * MINUTE_IN_SECONDS);
	return $release;
}

function wpcunter_plugin_update($update, $plugin_data, $plugin_file, $locales) {
	if ($plugin_file !== plugin_basename(dirname(__DIR__) . '/wp-cunter.php')) { return $update; }
	if (wpcunter_is_working_copy()) { return false; }
	$release = wpcunter_latest_release();
	if (!$release) { return false; }
	return array('version'=>$release['version'], 'package'=>$release['package'], 'tested'=>$release['tested'] ?? '', 'id'=>'https://github.com/Andrusi4ka/WP-Animted-Counter', 'slug'=>'wp-cunter', 'url'=>'https://github.com/Andrusi4ka/WP-Animted-Counter/releases', 'requires'=>'6.0', 'requires_php'=>'7.4', 'autoupdate'=>false);
}
add_filter('update_plugins_github.com', 'wpcunter_plugin_update', 10, 4);

function wpcunter_update_information($result, $action, $args) {
	if ($action !== 'plugin_information' || !isset($args->slug) || $args->slug !== 'wp-cunter') { return $result; }
	$release = wpcunter_latest_release();
	if (!$release) { return new WP_Error('wpcunter_updates_unavailable', 'Could not retrieve WP Animated Counter release information. Please try again later.'); }
	// WordPress cleans the sections when it shows them.
	$changelog = ($release['changelog'] ?? '') . '<p><a href="https://github.com/Andrusi4ka/WP-Animted-Counter/releases" target="_blank" rel="noopener noreferrer">Read release notes on GitHub</a></p>';
	return (object) array('name'=>'WP Animated Counter', 'slug'=>'wp-cunter', 'version'=>$release['version'], 'author'=>'<a href="https://relevant.no/">Relevant AS</a>', 'homepage'=>'https://github.com/Andrusi4ka/WP-Animted-Counter', 'requires'=>'6.0', 'tested'=>$release['tested'] ?? '', 'requires_php'=>'7.4', 'download_link'=>$release['package'], 'sections'=>array('description'=>'Theme-independent animated counters with responsive settings and optional WPBakery integration.', 'changelog'=>$changelog));
}
add_filter('plugins_api', 'wpcunter_update_information', 10, 3);

function wpcunter_update_link($links) {
	if (current_user_can('update_plugins') && !wpcunter_is_working_copy()) {
		$url = wp_nonce_url(admin_url('admin-post.php?action=wpcunter_check_updates'), 'wpcunter_check_updates');
		$links[] = '<a href="' . esc_url($url) . '">Check for updates</a>';
	}
	return $links;
}
add_filter('plugin_action_links_' . plugin_basename(dirname(__DIR__) . '/wp-cunter.php'), 'wpcunter_update_link');

function wpcunter_check_updates() {
	if (!current_user_can('update_plugins')) { wp_die('You are not allowed to update plugins.'); }
	check_admin_referer('wpcunter_check_updates');
	delete_site_transient('wpcunter_github_release');
	$release = wpcunter_latest_release();
	delete_site_transient('update_plugins');
	wp_update_plugins();
	$status = !$release ? 'unavailable' : (version_compare($release['version'], WPCUNTER_VERSION, '>') ? 'available' : 'current');
	wp_safe_redirect(add_query_arg('wpcunter_update', $status, self_admin_url('plugins.php')));
	exit;
}
add_action('admin_post_wpcunter_check_updates', 'wpcunter_check_updates');

function wpcunter_update_notice() {
	if (!current_user_can('update_plugins') || !isset($_GET['wpcunter_update']) || !is_string($_GET['wpcunter_update'])) { return; }
	$messages = array('available'=>'A new WP Animated Counter version is available. Use Update now in the plugin list.', 'current'=>'WP Animated Counter is up to date.', 'unavailable'=>'Could not check WP Animated Counter updates. Please try again later.');
	$status = $_GET['wpcunter_update'];
	if (isset($messages[$status])) {
		echo '<div class="notice notice-info is-dismissible"><p>' . esc_html($messages[$status]) . '</p></div>';
	}
}
add_action('admin_notices', 'wpcunter_update_notice');
