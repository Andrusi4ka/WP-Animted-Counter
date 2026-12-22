<?php
/**
 * The counter's settings box, laid out as Relevant Slider's: Animation and a
 * menu on the left, the chosen page beside it, the live preview in the other
 * half. admin.js switches the pages and draws the preview.
 */
defined( 'ABSPATH' ) || exit;

/** Menu pages: title, dashicon and blocks (a grey card each) of field names. */
function wpcunter_editor_pages() {
	return array(
		'numbers' => array( 'Numbers', 'dashicons-editor-ol', array(
			'values' => array( 'Values', array( 'start_value', 'value', 'suffix' ) ),
			'number_type' => array( 'Size and weight', array( 'font_size', 'font_weight' ) ),
		) ),
		'text' => array( 'Text', 'dashicons-editor-textcolor', array(
			'label' => array( 'Label', array( 'label' ) ),
			'label_type' => array( 'Size and weight', array( 'label_font_size', 'label_weight' ) ),
		) ),
		'appearance' => array( 'Appearance', 'dashicons-art', array(
			'colors' => array( 'Colors', array( 'color_scheme', 'color' ) ),
			'css' => array( 'Custom CSS', array( 'el_class' ) ),
		) ),
		'shape' => array( 'Shape', 'dashicons-marker', array(
			'ring' => array( 'Ring', array( 'ring_size', 'ring_thickness', 'ring_color' ) ),
			'marker' => array( 'Marker', array( 'marker_size', 'marker_color' ) ),
		) ),
		'gauge' => array( 'Speedometer', 'dashicons-dashboard', array(
			'scale' => array( 'Scale', array( 'gauge_max', 'gauge_sweep', 'gauge_ticks', 'track_color' ) ),
			'needle' => array( 'Needle', array( 'gauge_needle', 'needle_color' ) ),
			'wobble' => array( 'Wobble', array( 'gauge_wobble' ) ),
		) ),
	);
}

function wpcunter_editor( $post ) {
	wp_nonce_field( 'wpcunter_save', 'wpcunter_nonce' );
	$values = wpcunter_values( $post->ID );
	$fields = wpcunter_fields();
	$pages = wpcunter_editor_pages();
	echo '<div class="wpcunter-editor" data-palette="' . esc_attr( wp_json_encode( wpcunter_palette() ) ) . '">';

	echo '<div class="wpcunter-editor__main"><fieldset class="wpcunter-section" data-section="animation"><legend>Animation</legend>';
	foreach ( array( 'counter_animation', 'duration', 'slow_down' ) as $key ) { wpcunter_editor_field( $key, $fields[ $key ], $values ); }
	echo '</fieldset><nav class="wpcunter-menu" aria-label="Counter settings">';
	foreach ( $pages as $page => $meta ) {
		echo '<button type="button" class="wpcunter-menu__item" data-page="' . esc_attr( $page ) . '" aria-controls="wpcunter-page-' . esc_attr( $page ) . '" aria-current="' . ( 'numbers' === $page ? 'true' : 'false' ) . '"><span class="dashicons ' . esc_attr( $meta[1] ) . '" aria-hidden="true"></span><span>' . esc_html( $meta[0] ) . '</span></button>';
	}
	echo '</nav><div class="wpcunter-notes"><p class="wpcunter-notes__title" data-effect-title>About this effect</p><p data-effect-description>Choose a visual effect to accompany the number.</p><p class="wpcunter-notes__all">Every effect: counting starts when the counter comes into view and runs once; sizes per device (desktop, tablet, mobile); placed with a shortcode or the WPBakery element.</p></div></div>';

	echo '<div class="wpcunter-editor__pane">';
	foreach ( $pages as $page => $meta ) {
		echo '<fieldset class="wpcunter-section wpcunter-page" id="wpcunter-page-' . esc_attr( $page ) . '" data-page="' . esc_attr( $page ) . '"' . ( 'numbers' === $page ? '' : ' hidden' ) . '><legend>' . esc_html( $meta[0] ) . '</legend>';
		foreach ( $meta[2] as $block => $parts ) {
			echo '<div class="wpcunter-block" data-block="' . esc_attr( $block ) . '"><h4 class="wpcunter-subheading">' . esc_html( $parts[0] ) . '</h4>';
			foreach ( $parts[1] as $key ) { wpcunter_editor_field( $key, $fields[ $key ], $values ); }
			echo '</div>';
		}
		echo '</fieldset>';
	}
	echo '</div>';

	wpcunter_preview_panel();
	echo '</div>';
}

/** One field: a switch, a per-device field, a select or an input, with its help text. */
function wpcunter_editor_field( $key, $field, $values ) {
	if ( 'checkbox' === $field[1] ) {
		echo '<div class="wpcunter-field" data-field="' . esc_attr( $key ) . '"><input type="hidden" name="wpcunter_settings[' . esc_attr( $key ) . ']" value="0"><label class="wpcunter-switch"><input type="checkbox" id="wpcunter-' . esc_attr( $key ) . '" name="wpcunter_settings[' . esc_attr( $key ) . ']" value="1"' . checked( $values[ $key ], '1', false ) . '> ' . esc_html( $field[0] ) . '</label></div>';
		return;
	}
	if ( 'color' === $field[1] ) {
		wpcunter_color_field( $key, $field, $values );
		return;
	}
	if ( in_array( $key, wpcunter_responsive_keys(), true ) ) {
		wpcunter_responsive_field( $key, $field, $values );
		return;
	}
	$limits = array( 'duration' => ' min="100" max="60000"', 'gauge_sweep' => ' min="60" max="340"', 'gauge_ticks' => ' min="0" max="60"', 'gauge_wobble' => ' min="0"' );
	$notes = array(
		'suffix' => 'Shown after the number, for example: units, m, +, %.',
		'duration' => '1000 ms = 1 second. Sets the total time for the number and effect.',
		'el_class' => 'Extra classes on the counter, for your own CSS.',
		'gauge_max' => 'The value at the end of the scale. Empty: the final value fills the whole scale.',
		'gauge_wobble' => 'After counting, the number keeps dipping up to this much below the final value and the scale twitches like a real speedometer. 0 turns it off.',
	);
	echo '<div class="wpcunter-field" data-field="' . esc_attr( $key ) . '"><label for="wpcunter-' . esc_attr( $key ) . '">' . esc_html( $field[0] ) . '</label>';
	$attrs = ' id="wpcunter-' . esc_attr( $key ) . '" name="wpcunter_settings[' . esc_attr( $key ) . ']"' . ( isset( $limits[ $key ] ) ? $limits[ $key ] : '' );
	if ( is_array( $field[1] ) ) {
		echo '<select' . $attrs . '>';
		foreach ( $field[1] as $value => $name ) { echo '<option value="' . esc_attr( $value ) . '"' . selected( $values[ $key ], $value, false ) . '>' . esc_html( $name ) . '</option>'; }
		echo '</select>';
	} else {
		$step = in_array( $key, array( 'gauge_max', 'gauge_wobble' ), true ) ? 'any' : '1';
		echo '<input type="' . esc_attr( $field[1] ) . '"' . $attrs . ' value="' . esc_attr( $values[ $key ] ) . '"' . ( 'number' === $field[1] ? ' step="' . $step . '"' : '' ) . ( 'gauge_max' === $key ? ' placeholder="Final value"' : '' ) . '>';
	}
	if ( isset( $notes[ $key ] ) ) { echo '<p class="description">' . esc_html( $notes[ $key ] ) . '</p>'; }
	echo '</div>';
}

/**
 * A color, as Relevant Slider's: a swatch that opens the picker (Pickr,
 * admin.js) and keeps "#rrggbb" in its hidden input; Default goes back to the
 * field's own default.
 */
function wpcunter_color_field( $key, $field, $values ) {
	$notes = array( 'color' => 'Applies to the number, suffix and label. Effect colors are set on the Shape and Speedometer pages.' );
	$value = sanitize_hex_color( $values[ $key ] ) ?: $field[2];
	echo '<div class="wpcunter-field" data-field="' . esc_attr( $key ) . '"><label for="wpcunter-' . esc_attr( $key ) . '">' . esc_html( $field[0] ) . '</label>';
	echo '<span class="wpcunter-color" data-default="' . esc_attr( $field[2] ) . '"><input type="hidden" class="wpcunter-color__value" name="wpcunter_settings[' . esc_attr( $key ) . ']" value="' . esc_attr( $value ) . '">';
	echo '<button type="button" class="wpcunter-color__swatch" id="wpcunter-' . esc_attr( $key ) . '" aria-expanded="false" aria-label="' . esc_attr( $field[0] ) . '"><span class="wpcunter-color__chip" aria-hidden="true" style="background:' . esc_attr( $value ) . '"></span></button></span>';
	if ( isset( $notes[ $key ] ) ) { echo '<p class="description">' . esc_html( $notes[ $key ] ) . '</p>'; }
	echo '</div>';
}

/**
 * The picker's palette, as Relevant Slider's: the theme's colors (Woodmart's
 * primary, secondary and link colors; any theme's palette), then black, greys
 * and white; each color once.
 *
 * @return array [ [ 'color' => '#rrggbb', 'name' => string ], ... ]
 */
function wpcunter_palette() {
	$found = array();
	if ( function_exists( 'get_template' ) && 'woodmart' === get_template() ) {
		$options = get_option( 'xts-woodmart-options' );
		foreach ( array( 'primary-color' => 'Primary color', 'secondary-color' => 'Secondary color', 'link-color' => 'Link color' ) as $option => $name ) {
			$value = is_array( $options ) && isset( $options[ $option ] ) ? $options[ $option ] : '';
			$value = is_array( $value ) && isset( $value['idle'] ) ? $value['idle'] : $value;
			$found[] = array( is_string( $value ) ? $value : '', $name );
		}
	}
	if ( function_exists( 'wp_get_global_settings' ) ) {
		$theme = wp_get_global_settings( array( 'color', 'palette', 'theme' ) );
		foreach ( is_array( $theme ) ? $theme : array() as $entry ) {
			if ( is_array( $entry ) && isset( $entry['color'] ) && is_string( $entry['color'] ) ) { $found[] = array( $entry['color'], isset( $entry['name'] ) ? sanitize_text_field( (string) $entry['name'] ) : '' ); }
		}
	}
	foreach ( array( '#000000' => 'Black', '#444444' => 'Dark gray', '#888888' => 'Gray', '#cccccc' => 'Light gray', '#ffffff' => 'White' ) as $color => $name ) { $found[] = array( $color, $name ); }
	$palette = array();
	foreach ( $found as $entry ) {
		$hex = wpcunter_palette_hex( $entry[0] );
		if ( '' === $hex || isset( $palette[ $hex ] ) ) { continue; }
		$palette[ $hex ] = array( 'color' => $hex, 'name' => '' !== $entry[1] ? $entry[1] : $hex );
	}
	return array_values( $palette );
}

/** A theme's color as "#rrggbb": from "#rgb", "#rrggbb" or "rgb()"/"rgba()" (Woodmart keeps some so); '' for anything else. */
function wpcunter_palette_hex( $value ) {
	$value = strtolower( trim( (string) $value ) );
	if ( preg_match( '/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/', $value, $rgb ) ) {
		return sprintf( '#%02x%02x%02x', min( 255, (int) $rgb[1] ), min( 255, (int) $rgb[2] ), min( 255, (int) $rgb[3] ) );
	}
	$hex = (string) sanitize_hex_color( $value );
	return 4 === strlen( $hex ) ? '#' . $hex[1] . $hex[1] . $hex[2] . $hex[2] . $hex[3] . $hex[3] : $hex;
}

/**
 * The right half: the counter as these settings draw it, in a frame as wide as
 * the device (so the device sizes apply), scaled to the column. admin.js asks
 * wpcunter_preview_html() for the markup whenever a field changes.
 */
function wpcunter_preview_panel() {
	$plugin = dirname( __DIR__ ) . '/wp-cunter.php';
	echo '<div class="wpcunter-editor__preview"><div class="wpcunter-preview" data-url="' . esc_url( admin_url( 'admin-ajax.php' ) ) . '" data-nonce="' . esc_attr( wp_create_nonce( 'wpcunter_preview' ) ) . '" data-styles="' . esc_url( plugins_url( 'assets/frontend.css', $plugin ) . '?ver=' . wpcunter_asset_version( 'assets/frontend.css' ) ) . '" data-script="' . esc_url( plugins_url( 'assets/frontend.js', $plugin ) . '?ver=' . wpcunter_asset_version( 'assets/frontend.js' ) ) . '">';
	echo '<div class="wpcunter-preview__bar"><span class="wpcunter-preview__title">Preview</span><span class="wpcunter-preview__devices" role="group" aria-label="Preview device">';
	foreach ( array( 'desktop' => array( 'Desktop', 'desktop' ), 'tablet' => array( 'Tablet', 'tablet' ), 'mobile' => array( 'Mobile', 'smartphone' ) ) as $device => $meta ) {
		echo '<button type="button" data-preview-device="' . esc_attr( $device ) . '" aria-pressed="' . ( 'desktop' === $device ? 'true' : 'false' ) . '" title="' . esc_attr( $meta[0] ) . '"><span class="dashicons dashicons-' . esc_attr( $meta[1] ) . '" aria-hidden="true"></span><span class="screen-reader-text">' . esc_html( $meta[0] ) . '</span></button>';
	}
	echo '</span><button type="button" class="button wpcunter-preview__dark" aria-pressed="false" title="Dark background"><span class="dashicons dashicons-lightbulb" aria-hidden="true"></span><span class="screen-reader-text">Dark background</span></button>';
	echo '<button type="button" class="button wpcunter-preview__replay"><span class="dashicons dashicons-controls-repeat" aria-hidden="true"></span>Replay</button></div>';
	echo '<div class="wpcunter-preview__stage"><iframe class="wpcunter-preview__frame" title="Counter preview" tabindex="-1"></iframe></div>';
	echo '<p class="wpcunter-preview__size" aria-live="polite"></p><p class="description">Drawn with the plugin’s own styles; on the site the counter takes the theme’s fonts.</p></div></div>';
}

/** Markup for the preview from the unsaved fields; never a saved counter's ID. */
function wpcunter_preview_html( $input ) {
	$input = is_array( $input ) ? $input : array();
	unset( $input['id'] );
	return wpcunter_render_counter( wpcunter_sanitize_settings( $input ) );
}

add_action( 'wp_ajax_wpcunter_preview', function() {
	check_ajax_referer( 'wpcunter_preview', 'nonce' );
	if ( ! current_user_can( 'edit_posts' ) ) { wp_send_json_error( null, 403 ); return; }
	wp_send_json_success( array( 'html' => wpcunter_preview_html( isset( $_POST['wpcunter_settings'] ) && is_array( $_POST['wpcunter_settings'] ) ? wp_unslash( $_POST['wpcunter_settings'] ) : array() ) ) );
} );
