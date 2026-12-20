=== WP Animated Counter ===
Contributors: andrusi4ka
Tags: counter, animated counter, wpbakery, responsive
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.10.1
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Reusable animated counters with an English admin editor, shortcodes and optional WPBakery integration.

== Description ==
Create multiple counters, set numbers and suffixes, and configure independent text/number sizes for desktop, tablet and mobile. Works without Woodmart or WPBakery. Includes ring fill, arc with marker and gradient arc with marker, with centered content and configurable duration.

Reports to Relevant: once a day, and when one of Relevant's plugins is installed, updated, switched on or off or deleted, the site tells Relevant AS its address, its WordPress and PHP versions, the plugin's version and the newer one WordPress offers, how many users of each role have access, and the role (never the name) of the user behind the change; also what the plugin says of itself: its description, author, requirements, latest changes and the pictures of its README. This is how Relevant knows where a fix is needed. Relevant can ask the site to report or to update the plugin. Nothing runs on the site's own pages.

== Installation ==
Upload the release ZIP under Plugins > Add New > Upload Plugin, then activate WP Animated Counter. Create and publish a counter under Animated Counter, then paste its shortcode into a page.

== Changelog ==

= 1.10.1 =
* Relevant's centre now finds WP Animated Counter by itself as soon as it is released, also before any site has it. Nothing changes on the sites.

= 1.10.0 =
* Reports to Relevant: the site tells Relevant AS which version of WP Animated Counter it has and when it is installed, updated, switched on or off or deleted, so Relevant knows where an update is needed, and can update it from afar. No names are sent, only roles; what is sent is listed in the plugin's description. Counters work as before.
* Updates: the site reads one small file of the latest release instead of asking GitHub's API, which allows few requests from one server and answered with an error where many sites or plugins share one.
* View details shows the changes of the new version.
* The plugin's author is now Relevant AS (https://relevant.no/).

= 1.9.1 =
* Added native WordPress updates from GitHub Releases and a manual Check for updates link.
* Added counter duplication into a new draft and fixed the leave-page warning on Save.

= 1.9.0 =
* Added ring animations, responsive ring and marker controls, duration and easing, and a simplified editor. Removed unused layout assets and expanded automated PHP, JavaScript and browser checks.

= 1.8.0 =
* First public release. Includes standalone rendering, reusable counters, responsive typography, visual layout settings, shared colors and automated checks.
