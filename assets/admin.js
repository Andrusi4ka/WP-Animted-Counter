(function () {
    'use strict';
    var descriptions = {
        none: 'Animates the number without a visual effect.',
        ring: 'A full circle fills with the count. The number and label stay inside.',
        ring_marker: 'An open arc fills with the count. A circular marker follows its tip.',
        ring_band: 'An open gradient arc fades from fully transparent to solid color at the moving marker. No outline.',
        speedometer: 'A gauge with tick marks counts up once, then keeps twitching just below the final value like a real speedometer.'
    };
    var shaped = ['ring', 'ring_marker', 'ring_band', 'speedometer'];
    var marked = ['ring_marker', 'ring_band'];
    // Preview frames in CSS pixels: the narrowest width of each device in the
    // plugin's breakpoints (desktop from 1025px), so the counter is drawn large.
    var screens = {desktop: [1025, 560], tablet: [768, 760], mobile: [390, 700]};

    function remember(key, value) {
        try { window.localStorage.setItem(key, value); } catch (error) { /* private mode */ }
    }
    function recall(key) {
        try { return window.localStorage.getItem(key); } catch (error) { return null; }
    }

    document.querySelectorAll('.wpcunter-editor').forEach(function (editor) {
        var effect = editor.querySelector('#wpcunter-counter_animation');
        var items = Array.from(editor.querySelectorAll('.wpcunter-menu__item'));
        var pages = Array.from(editor.querySelectorAll('.wpcunter-page'));
        var preview = {device: function () {}};

        // The menu opens one page; a hidden item (not for this effect) falls back to the first.
        function open(name, keep) {
            var item = items.find(function (entry) { return entry.dataset.page === name && !entry.hidden; }) || items[0];
            items.forEach(function (entry) { entry.setAttribute('aria-current', String(entry === item)); });
            pages.forEach(function (page) { page.hidden = page.dataset.page !== item.dataset.page; });
            if (keep) remember('wpcunter-page', item.dataset.page);
        }
        items.forEach(function (item) {
            item.addEventListener('click', function () { open(item.dataset.page, true); });
        });

        function dependencies() {
            var name = effect.value;
            editor.querySelector('[data-field=color]').hidden = editor.querySelector('#wpcunter-color_scheme').value !== 'custom';
            editor.querySelector('[data-effect-title]').textContent = 'About ' + effect.options[effect.selectedIndex].text;
            editor.querySelector('[data-effect-description]').textContent = descriptions[name] || descriptions.none;
            editor.querySelector('[data-field=ring_thickness] label').textContent = name === 'ring_band' ? 'Gradient thickness, px' : 'Ring thickness, px';
            editor.querySelector('[data-field=ring_color] label').textContent = name === 'ring_band' ? 'Gradient color' : (name === 'ring_marker' ? 'Arc color' : (name === 'speedometer' ? 'Scale color' : 'Ring color'));
            editor.querySelector('.wpcunter-menu__item[data-page=shape]').hidden = !shaped.includes(name);
            editor.querySelector('.wpcunter-menu__item[data-page=gauge]').hidden = name !== 'speedometer';
            editor.querySelector('[data-block=marker]').hidden = !marked.includes(name);
            editor.querySelector('[data-field=needle_color]').hidden = !editor.querySelector('#wpcunter-gauge_needle').checked;
            var current = items.find(function (item) { return item.getAttribute('aria-current') === 'true'; });
            if (!current || current.hidden) open('numbers', false);
        }

        // Per-device fields: one input per device, the chosen one shown.
        var responsive = Array.from(editor.querySelectorAll('.wpcunter-responsive'));
        function show(field, device) {
            var label = field.querySelector('label');
            field.querySelectorAll('.wpcunter-devices button').forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.device === device)); });
            field.querySelectorAll('[data-device-input]').forEach(function (input) {
                input.hidden = input.dataset.deviceInput !== device;
                if (!input.hidden) label.htmlFor = input.id;
            });
        }
        responsive.forEach(function (field) {
            var inputs = Array.from(field.querySelectorAll('[data-device-input]'));
            function sync() {
                var inherited = inputs[0].value;
                inputs.forEach(function (input, index) {
                    if (index > 0 && input.tagName === 'INPUT') input.placeholder = inherited || 'Inherit';
                    if (input.value !== '') inherited = input.value;
                });
                field.querySelectorAll('.wpcunter-devices button').forEach(function (button) {
                    var input = inputs.find(function (item) { return item.dataset.deviceInput === button.dataset.device; });
                    button.classList.toggle('has-value', button.dataset.device !== 'desktop' && input.value !== '');
                });
            }
            // A device chosen on one field is chosen on all of them and in the preview.
            field.querySelectorAll('.wpcunter-devices button').forEach(function (button) {
                button.addEventListener('click', function () {
                    responsive.forEach(function (each) { show(each, button.dataset.device); });
                    preview.device(button.dataset.device);
                });
            });
            field.addEventListener('input', sync);
            field.addEventListener('change', sync);
            sync();
        });

        colorFields(editor);
        editor.addEventListener('change', dependencies);
        open(recall('wpcunter-page') || 'numbers', false);
        dependencies();
        preview = livePreview(editor, function (device) {
            responsive.forEach(function (field) { show(field, device); });
        });
    });

    // The eyedropper's icon, as Relevant Slider's (WP Banner's pipette).
    var EYEDROPPER = '<svg viewBox="314 314 380 380" aria-hidden="true" focusable="false" fill="currentColor">' +
        '<rect x="480.78" y="406.64" width="177.31" height="63.87" rx="31.93" ry="31.93" transform="translate(476.9 -274.19) rotate(45)"/>' +
        '<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-miterlimit="10" stroke-width="20" d="M621.5,373.23c7.35-7.35,19.25-7.35,26.6,0"/>' +
        '<path d="M653.93,354.08c13.82,13.82,13.82,36.32,0,50.15l-194.31,194.31c-8.98,8.98-22.19,12.47-34.48,9.11l-11.21-3.06-57.7,57.7c-2.72,2.72-7.13,2.72-9.84,0-3.08-3.08-3.08-8.1,0-11.17l57.04-57.04-3.06-11.21c-3.37-12.29.13-25.5,9.11-34.48l194.31-194.31c13.82-13.82,36.32-13.82,50.15,0M668.07,339.94h0c-21.66-21.66-56.77-21.66-78.43,0l-194.31,194.31c-14.6,14.6-19.35,35.31-14.26,53.9l-48.82,48.82c-10.9,10.9-10.9,28.56,0,39.46h0c10.53,10.53,27.6,10.53,38.13,0l49.48-49.48c18.59,5.08,39.3.34,53.9-14.26l194.31-194.31c21.66-21.66,21.66-56.77,0-78.43h0Z"/>' +
        '</svg>';

    function hexOf(red, green, blue) {
        return '#' + [red, green, blue].map(function (channel) {
            return ('0' + Math.max(0, Math.min(255, Math.round(Number(channel)))).toString(16)).slice(-2);
        }).join('');
    }

    // Every color field, as Relevant Slider's: a swatch that opens Pickr (the
    // color, hue, the palette: the theme's colors, black, greys and white;
    // HEX / RGB / HSL; the eyedropper where the browser has one; Cancel: back
    // to the color it had when opened; Default: the field's default). The
    // color goes into the field's hidden input as "#rrggbb", which the
    // preview and WordPress's "unsaved changes" warning take as any change.
    function colorFields(editor) {
        var palette = [];
        try { palette = JSON.parse(editor.dataset.palette || '[]'); } catch (error) { palette = []; }
        editor.querySelectorAll('.wpcunter-color').forEach(function (pick) {
            var input = pick.querySelector('.wpcunter-color__value');
            var button = pick.querySelector('.wpcunter-color__swatch');
            var chip = pick.querySelector('.wpcunter-color__chip');
            var pickr = null, syncing = false;
            function current() {
                return /^#[0-9a-f]{6}$/i.test(input.value) ? input.value.toLowerCase() : pick.dataset.default;
            }
            function set(hex) {
                chip.style.background = hex;
                if (input.value === hex) return;
                input.value = hex;
                input.dispatchEvent(new window.Event('change', {bubbles: true}));
            }
            // Into Pickr without a "change" of its own; what Cancel goes back to.
            function showCurrent() {
                syncing = true;
                pickr.setColor(current(), true);
                syncing = false;
                pickr.applyColor(true);
            }
            function fromPickr(color) {
                if (!color || syncing) return;
                var rgba = color.toRGBA();
                set(hexOf(rgba[0], rgba[1], rgba[2]));
            }
            chip.style.background = current();
            button.addEventListener('click', function () {
                if (pickr || !window.Pickr) return;
                // The first time it opens: one window each, in the body.
                pickr = window.Pickr.create({
                    el: button,
                    useAsButton: true,
                    theme: 'classic',
                    appClass: 'wpcunter-pcr',
                    position: 'bottom-start',
                    default: current(),
                    defaultRepresentation: 'HEX',
                    lockOpacity: true,
                    swatches: palette.map(function (entry) { return entry.color; }),
                    i18n: {
                        'ui:dialog': 'Color picker', 'btn:toggle': button.getAttribute('aria-label'), 'btn:swatch': 'Color',
                        'btn:cancel': 'Cancel', 'aria:btn:cancel': 'Back to the color it had when opened', 'aria:input': 'Color value',
                        'aria:palette': 'Color and brightness', 'aria:hue': 'Hue'
                    },
                    components: {preview: false, opacity: false, hue: true, interaction: {hex: true, rgba: true, hsla: true, input: true, cancel: true}}
                });
                pickr.on('init', function (instance) {
                    var app = instance.getRoot().app;
                    app.querySelectorAll('.pcr-swatches > button').forEach(function (swatch, index) {
                        if (palette[index]) { swatch.title = palette[index].name; swatch.setAttribute('aria-label', palette[index].name); }
                    });
                    // Default after Cancel: red, as Pickr's own Clear.
                    var reset = document.createElement('input');
                    reset.type = 'button';
                    reset.className = 'pcr-clear wpcunter-pcr__default';
                    reset.value = 'Default';
                    reset.setAttribute('aria-label', 'Back to the default color');
                    reset.addEventListener('click', function () { set(pick.dataset.default); showCurrent(); });
                    app.querySelector('.pcr-interaction').appendChild(reset);
                    // The eyedropper beside the color's code (Chrome, Edge, Opera): a color from anywhere on the screen.
                    if (window.EyeDropper) {
                        var dropper = document.createElement('button');
                        dropper.type = 'button';
                        dropper.className = 'wpcunter-pcr__dropper';
                        dropper.title = 'Pick a color from the screen';
                        dropper.setAttribute('aria-label', dropper.title);
                        dropper.innerHTML = EYEDROPPER;
                        dropper.addEventListener('click', function () {
                            new window.EyeDropper().open().then(function (picked) {
                                var value = String(picked && picked.sRGBHex || '');
                                var rgb = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(value);
                                var hex = rgb ? hexOf(rgb[1], rgb[2], rgb[3]) : value.toLowerCase();
                                if (/^#[0-9a-f]{6}$/.test(hex)) { set(hex); showCurrent(); }
                            }).catch(function () { /* Escape: no change */ });
                        });
                        var result = app.querySelector('.pcr-result');
                        var line = document.createElement('span');
                        line.className = 'wpcunter-pcr__break';
                        result.after(dropper, line);
                    }
                    instance.show();
                });
                pickr.on('show', function () { showCurrent(); button.setAttribute('aria-expanded', 'true'); });
                pickr.on('hide', function () { button.setAttribute('aria-expanded', 'false'); });
                pickr.on('change', fromPickr);
                pickr.on('cancel', function (instance) { fromPickr(instance.getColor()); instance.hide(); });
            });
        });
    }

    // The counter as the unsaved fields draw it, re-rendered by the server
    // (wpcunter_preview_html()) a moment after the last change.
    function livePreview(editor, onDevice) {
        var panel = editor.querySelector('.wpcunter-preview');
        var frame = panel.querySelector('.wpcunter-preview__frame');
        var stage = panel.querySelector('.wpcunter-preview__stage');
        var size = panel.querySelector('.wpcunter-preview__size');
        var dark = panel.querySelector('.wpcunter-preview__dark');
        var buttons = Array.from(panel.querySelectorAll('[data-preview-device]'));
        var device = 'desktop', markup = '', request = 0, timer = 0;

        function fit() {
            var screen = screens[device];
            var width = stage.clientWidth || screen[0];
            var scale = Math.min(1, width / screen[0], 480 / screen[1]);
            frame.style.width = screen[0] + 'px';
            frame.style.height = screen[1] + 'px';
            frame.style.transform = 'scale(' + scale + ')';
            frame.style.left = Math.max(0, (width - screen[0] * scale) / 2) + 'px';
            stage.style.height = Math.round(screen[1] * scale) + 'px';
            size.textContent = screen[0] + ' × ' + screen[1] + ' px';
        }
        function draw() {
            var background = dark.getAttribute('aria-pressed') === 'true' ? '#121212' : '#fff';
            frame.srcdoc = '<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="' + panel.dataset.styles + '">' +
                '<style>html,body{height:100%;margin:0}body{display:grid;place-items:center;padding:24px;box-sizing:border-box;background:' + background +
                ';font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}</style></head><body>' + markup +
                '<script src="' + panel.dataset.script + '"><\/script></body></html>';
        }
        function refresh() {
            if (!window.fetch) return;
            var body = new window.FormData();
            editor.querySelectorAll('[name^="wpcunter_settings["]').forEach(function (input) {
                if (input.type !== 'checkbox' || input.checked) body.append(input.name, input.value);
            });
            body.append('action', 'wpcunter_preview');
            body.append('nonce', panel.dataset.nonce);
            var mine = ++request;
            panel.classList.add('is-loading');
            window.fetch(panel.dataset.url, {method: 'POST', body: body, credentials: 'same-origin'})
                .then(function (response) { return response.json(); })
                .then(function (json) {
                    if (mine === request && json.success) { markup = json.data.html; draw(); }
                })
                .catch(function () { /* the last preview stays */ })
                .then(function () { if (mine === request) panel.classList.remove('is-loading'); });
        }
        function later(event) {
            if (panel.contains(event.target)) return;
            window.clearTimeout(timer);
            timer = window.setTimeout(refresh, 350);
        }
        function choose(name) {
            device = name;
            buttons.forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.previewDevice === name)); });
            fit();
        }

        editor.addEventListener('input', later);
        editor.addEventListener('change', later);
        buttons.forEach(function (button) {
            button.addEventListener('click', function () { choose(button.dataset.previewDevice); onDevice(device); });
        });
        // Dark by default for light text; then as it was left.
        var stored = recall('wpcunter-preview-dark');
        dark.setAttribute('aria-pressed', String(stored === null ? editor.querySelector('#wpcunter-color_scheme').value === 'light' : stored === '1'));
        dark.addEventListener('click', function () {
            var on = dark.getAttribute('aria-pressed') !== 'true';
            dark.setAttribute('aria-pressed', String(on));
            remember('wpcunter-preview-dark', on ? '1' : '0');
            draw();
        });
        panel.querySelector('.wpcunter-preview__replay').addEventListener('click', draw);
        if ('ResizeObserver' in window) new window.ResizeObserver(fit).observe(stage);
        else window.addEventListener('resize', fit);
        fit();
        refresh();
        return {device: choose};
    }
}());
