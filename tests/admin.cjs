const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');

const root = path.join(__dirname, '..');
const php = process.env.PHP_BIN || 'php';
const html = execFileSync(php, [path.join(__dirname, 'render.php'), '--html'], {encoding: 'utf8'});
const css = fs.readFileSync(path.join(root, 'assets/admin.css'), 'utf8');
const dom = new JSDOM(`<style>${css}</style><form>${html}</form>`, {runScripts: 'outside-only', url: 'https://example.test/wp-admin/post.php'});
const {document, Event, FormData} = dom.window;
dom.window.eval(fs.readFileSync(path.join(root, 'assets/admin.js'), 'utf8'));
const $ = selector => document.querySelector(selector);
const visiblePage = () => Array.from(document.querySelectorAll('.wpcunter-page')).filter(page => !page.hidden).map(page => page.dataset.page);
const effect = $('#wpcunter-counter_animation');
const choose = value => { effect.value = value; effect.dispatchEvent(new Event('change', {bubbles: true})); };

// Layout: Animation and the menu on the left, one page beside it, the preview.
assert.deepEqual(Array.from($('[data-section=animation]').querySelectorAll('[data-field]')).map(node => node.dataset.field), ['counter_animation', 'duration', 'slow_down']);
assert.ok($('.wpcunter-editor__main .wpcunter-menu') && $('.wpcunter-editor__pane') && $('.wpcunter-editor__preview .wpcunter-preview__frame'));
assert.deepEqual(visiblePage(), ['numbers'], 'Numbers is open first');
assert.equal($('#wpcunter-label').closest('.wpcunter-page').dataset.page, 'text');
assert.equal($('#wpcunter-color_scheme').closest('.wpcunter-page').dataset.page, 'appearance');
assert.equal($('#wpcunter-el_class').closest('.wpcunter-page').dataset.page, 'appearance');
assert.equal($('#wpcunter-gauge_wobble').closest('.wpcunter-page').dataset.page, 'gauge');
assert.equal(dom.window.getComputedStyle($('.wpcunter-editor')).gridTemplateColumns.includes('2fr'), true, 'The preview takes half of the box');
$('.wpcunter-menu__item[data-page=text]').click();
assert.deepEqual(visiblePage(), ['text']);
assert.equal($('.wpcunter-menu__item[data-page=text]').getAttribute('aria-current'), 'true');
assert.equal($('.wpcunter-menu__item[data-page=numbers]').getAttribute('aria-current'), 'false');
assert.equal(dom.window.localStorage.getItem('wpcunter-page'), 'text', 'The open page is remembered');

// Per-device fields; a device chosen on one field applies to all and the preview.
const input = $('#wpcunter-font_size');
const mobile = $('#wpcunter-font_size_mobile');
const field = input.closest('.wpcunter-responsive');
field.querySelector('[data-device=mobile]').click();
assert.equal(input.hidden, true);
assert.equal(mobile.hidden, false);
assert.equal(field.querySelector('label').htmlFor, mobile.id);
assert.equal($('#wpcunter-label_font_size_mobile').hidden, false, 'Other fields follow the device');
assert.equal($('[data-preview-device=mobile]').getAttribute('aria-pressed'), 'true', 'The preview follows the device');
mobile.value = '22.5';
mobile.dispatchEvent(new Event('input', {bubbles: true}));
assert.equal(field.querySelector('[data-device=mobile]').classList.contains('has-value'), true);
assert.equal(new FormData(document.querySelector('form')).get('wpcunter_settings[font_size_mobile]'), '22.5');
$('[data-preview-device=desktop]').click();
assert.equal(mobile.value, '22.5', 'Switching device preserves values');
assert.equal(mobile.hidden, true, 'Fields follow the preview device');
assert.equal(field.querySelector('[data-device=desktop]').getAttribute('aria-pressed'), 'true');
assert.equal(dom.window.getComputedStyle(input).height, '36px');
assert.equal(dom.window.getComputedStyle($('#wpcunter-font_weight')).height, '36px');

// Dependencies.
const scheme = $('#wpcunter-color_scheme');
assert.equal($('[data-field=color]').hidden, true);
scheme.value = 'custom';
scheme.dispatchEvent(new Event('change', {bubbles: true}));
assert.equal($('[data-field=color]').hidden, false);
const slowdown = $('#wpcunter-slow_down');
assert.equal(slowdown.checked, true);
assert.ok(slowdown.closest('.wpcunter-switch'), 'Checkboxes are switches');
slowdown.checked = false;
assert.deepEqual(new FormData(document.querySelector('form')).getAll('wpcunter_settings[slow_down]'), ['0'], 'Unchecked option submits false');
assert.equal(document.querySelectorAll('input[name="wpcunter_settings[label]"]').length, 1);
assert.equal($('#wpcunter-size'), null);
assert.equal($('#wpcunter-label_size'), null);
assert.equal($('[role=tablist]'), null);

choose('none');
assert.equal($('.wpcunter-menu__item[data-page=shape]').hidden, true, 'No shape page without a ring');
assert.equal($('.wpcunter-menu__item[data-page=gauge]').hidden, true);
choose('ring');
assert.equal($('.wpcunter-menu__item[data-page=shape]').hidden, false);
assert.equal($('[data-block=marker]').hidden, true);
choose('ring_band');
assert.equal($('[data-field=ring_thickness] label').textContent, 'Gradient thickness, px');
assert.equal($('[data-field=ring_color] label').textContent, 'Gradient color');
assert.ok($('[data-effect-description]').textContent.includes('No outline'));
assert.equal($('[data-effect-title]').textContent, 'About Gradient arc with marker');
assert.equal($('[data-block=marker]').hidden, false);
assert.deepEqual(Array.from($('[data-block=ring]').querySelectorAll(':scope > [data-field]')).map(node => node.dataset.field), ['ring_size', 'ring_thickness', 'ring_color']);
$('[data-field=ring_size] [data-device=mobile]').click();
assert.equal($('#wpcunter-ring_size_mobile').hidden, false);
assert.equal($('#wpcunter-ring_size').hidden, true);
choose('ring_marker');
assert.equal($('[data-field=ring_thickness] label').textContent, 'Ring thickness, px');
assert.equal($('[data-field=ring_color] label').textContent, 'Arc color');
choose('speedometer');
assert.equal($('.wpcunter-menu__item[data-page=gauge]').hidden, false);
assert.equal($('[data-block=marker]').hidden, true);
assert.equal($('[data-field=ring_color] label').textContent, 'Scale color');
$('.wpcunter-menu__item[data-page=gauge]').click();
assert.deepEqual(visiblePage(), ['gauge']);
const needle = $('#wpcunter-gauge_needle');
assert.equal($('[data-field=needle_color]').hidden, false);
needle.checked = false;
needle.dispatchEvent(new Event('change', {bubbles: true}));
assert.equal($('[data-field=needle_color]').hidden, true, 'Needle color only with a needle');
choose('none');
assert.deepEqual(visiblePage(), ['numbers'], 'A page that no longer applies falls back to Numbers');

// Colors: a swatch over a hidden "#rrggbb" input (Pickr opens on a click in the browser).
const ringColor = $('[data-field=ring_color]');
assert.equal(ringColor.querySelector('label').htmlFor, 'wpcunter-ring_color');
assert.equal($('#wpcunter-ring_color').tagName, 'BUTTON');
assert.equal(ringColor.querySelector('.wpcunter-color__value').value, '#cb943e');
assert.equal(new FormData(document.querySelector('form')).get('wpcunter_settings[track_color]'), '#ffffff');
assert.equal(ringColor.querySelector('.wpcunter-color__chip').style.background, 'rgb(203, 148, 62)');
assert.deepEqual(JSON.parse($('.wpcunter-editor').dataset.palette).map(entry => entry.name), ['Black', 'Dark gray', 'Gray', 'Light gray', 'White']);
assert.equal(document.querySelectorAll('input[type=color]').length, 0);

// Preview controls.
const dark = $('.wpcunter-preview__dark');
const wasDark = dark.getAttribute('aria-pressed');
dark.click();
assert.notEqual(dark.getAttribute('aria-pressed'), wasDark);
assert.equal(dom.window.localStorage.getItem('wpcunter-preview-dark'), dark.getAttribute('aria-pressed') === 'true' ? '1' : '0');
$('[data-preview-device=tablet]').click();
assert.equal($('.wpcunter-preview__frame').style.width, '768px');
assert.equal($('.wpcunter-preview__size').textContent, '768 × 760 px');
dom.window.close();
console.log('PASS: admin menu and pages, device switching with the preview, value persistence, dependencies and preview controls');
