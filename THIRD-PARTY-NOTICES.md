# Third-party material

`assets/images/counter-icon.svg` bundles the WordPress Dashicons `performance` symbol from the installed WordPress SVG sprite for the WPBakery element icon (GPL-2.0-or-later). Device controls use WordPress Dashicons font files supplied by WordPress, which are not bundled here.

`assets/vendor/pickr/` bundles Pickr 1.9.1 by Simon Reinisch (https://github.com/Simonwep/pickr), MIT License (`assets/vendor/pickr/LICENSE`), unchanged: `pickr.min.js` and its `classic.min.css` theme, the color picker of the settings screen, as in Relevant Slider.

Woodmart layout illustrations were removed with the obsolete alignment UI. Woodmart, Swiper and Relevant Slider are not required.

jsdom, PostCSS, jscpd, playwright-core and pngjs are development-only dependencies. Their versions/dependency metadata are recorded in `package-lock.json`; their licenses are included with their npm packages. These packages, tests and browser screenshots are excluded from release ZIPs.