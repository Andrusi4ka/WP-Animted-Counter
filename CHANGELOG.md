# Changelog

## 1.11.0 — 2026-12-22

- New settings screen in the layout and colors of Relevant Slider: the effect and a menu of pages on the left (Numbers, Text, Appearance, Shape, Speedometer; pages that do not apply to the effect are hidden), the fields of the chosen page in grey blocks, switches instead of checkboxes, color fields as Relevant Slider's (a swatch that opens Pickr 1.9.1, bundled: the theme's colors, black, greys and white, HEX / RGB / HSL, an eyedropper where the browser has one, Cancel and Default), and a live preview on the right drawn by the server from the unsaved fields, at the device's width, on a light or dark background, with Replay.
- Added the Speedometer effect: an arc of adjustable angle with tick marks and a track color, an optional scale maximum above the final value, an optional needle that follows the arc, and an idle wobble after counting, where the number dips slightly below the final value and the scale twitches. It runs once, pauses off screen and respects reduced motion.

## 1.10.1 — 2026-12-20

- `update.json` names the plugin's slug, `wp-cunter`: Relevant's centre (Plugin Monitor 0.7.0 on) finds the plugin on GitHub by it. The plugin itself is unchanged.

## 1.10.0 — 2026-12-19

- Added the beacon (`beacon/`): reports to Relevant, also on deletion (`uninstall.php`; counters stay in the database).
- Update checks read the release's `update.json` instead of GitHub's API (60 requests an hour from one server); View details shows the changelog.
- A git working copy is no longer offered updates.
- Releases also carry `wp-cunter.zip`, the same file, for updates from the centre.
- Author: Relevant AS. Added an icon and screenshots.

## 1.9.1 — 2026-10-19

- Fixed the leave-page warning on Save by restoring the native WordPress publishing container around the custom button.
- Added a protected Duplicate row action: copy all stored counter settings into a new draft with its own shortcode ID.
- Added native WordPress update checks and release ZIP downloads from GitHub.
- Added a permission/nonce-protected Check for updates link and plugin version details.
- Cached release metadata and transient failures; excluded drafts, prereleases and unexpected download URLs.
- Added updater tests for caching, failures, package validation and isolation from other plugins.

## 1.9.0 — 2026-10-19

- Added Ring fill, Arc with marker and Gradient arc with marker.
- Added a true angular opacity gradient, direct gradient thickness and symmetric open-arc geometry.
- Added responsive ring diameter/thickness and marker diameter, independent effect colors and adjustable marker color.
- Added configurable duration (default 2000ms) and optional quartic end slowdown.
- Reserved number width to prevent layout shifts during counting, font loads and viewport resizing.
- Simplified admin: Numbers/Text/Appearance on the left; Animations on the right; 50/25/25 effect/duration/slowdown controls.
- Replaced publishing controls with Save/Delete and a shortcode block; added matching WPBakery/menu icons.
- Removed placeholders, alignment controls, design tabs and unused layout assets/CSS.
- Preserved existing IDs, aliases, legacy size conversion and hidden design values.
- Added Chrome pixel/geometry/animation checks, native WordPress publish/save/Trash integration tests and stronger static/reference checks.

## 1.8.0 — 2026-10-19

First public release of the theme-independent plugin.

- Reusable counter records, English admin UI and blue accents.
- Shortcodes and optional WPBakery saved/inline elements.
- Start/final values, arbitrary suffixes, independent number and label sizes/weights.
- Desktop/tablet/mobile typography and spacing with inheritance.
- Visual alignment controls with bundled illustrations.
- Shared color scheme, custom color, background, spacing and radius.
- Viewport-triggered counting, reduced-motion support and screen-reader final values.
- Legacy preset conversion without changing previously configured pixel sizes.
- Animation placeholders, ready for future effects.
- Shared validation for admin saves and shortcodes, decimal-safe counts, balanced markup.
- Removed duplicate/obsolete CSS and unreachable editor branches.
- PHP, DOM, animation, asset, dead-code and duplication checks; WordPress integration test.
