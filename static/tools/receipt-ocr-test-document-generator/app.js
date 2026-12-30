/*
 * Receipt & OCR Test Document Generator — renders synthetic OCR receipts and
 * text blocks with SymbolGen's renderMark('receipt' | 'text_block').
 */
(function () {
    'use strict';

    var T = window.SymbolGenTools;
    var analytics = window.DemoAnalytics || {
        ready: function () { }, error: function () { }, start: function () { },
        success: function () { }, fail: function () { }, action: function () { },
        trialClick: function () { }
    };

    var els = {};
    var activeKind = 'receipt';
    var last = null;
    var previewUrl = null;
    var defaults = {};

    function cacheElements() {
        [
            'kind-tabs', 'kind-badge', 'dpi', 'randomize', 'status', 'preview', 'size-badge',
            'download-png', 'download-pdf', 'download-json', 'truth-badge', 'meta-grid', 'meta-json'
        ].forEach(function (id) {
            els[id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function cacheDefaults() {
        T.$all('[data-field]').forEach(function (input) {
            defaults[input.id] = input.value;
        });
        defaults.dpi = els.dpi.value;
    }

    function activePanel() {
        return document.querySelector('.kind-panel[data-kind="' + activeKind + '"]');
    }

    function parseItems(text) {
        var items = [];
        var bad = [];
        String(text || '').split('\n').forEach(function (line) {
            var trimmed = line.trim();
            if (!trimmed) return;
            var parts = trimmed.split('|');
            if (parts.length < 3) {
                bad.push(trimmed);
                return;
            }
            var name = parts[0].trim();
            var qty = parseInt(parts[1].trim(), 10);
            var price = Number(parts[2].trim());
            if (!name || !isFinite(qty) || qty <= 0 || !isFinite(price) || price < 0) {
                bad.push(trimmed);
                return;
            }
            items.push({ name: name, qty: qty, price: price });
        });
        return { items: items, bad: bad };
    }

    function collectFields() {
        var fields = {};
        T.$all('[data-field]', activePanel()).forEach(function (input) {
            var key = input.dataset.field;
            var type = input.dataset.type;
            var raw = input.value.trim();
            if (type === 'int') fields[key] = parseInt(raw, 10);
            else if (type === 'num') fields[key] = Number(raw);
            else fields[key] = raw;
        });
        if (activeKind === 'receipt') {
            var parsed = parseItems(document.getElementById('receipt-items').value);
            if (!parsed.items.length) throw new Error('Add at least one line item in the form name|quantity|price.');
            fields.items = parsed.items;
            fields._badItems = parsed.bad;
        }
        return fields;
    }

    function render() {
        try {
            var fields = collectFields();
            var cleanFields = {};
            Object.keys(fields).forEach(function (k) { if (k.charAt(0) !== '_') cleanFields[k] = fields[k]; });
            var api = T.requireSymbolGen();
            var dpi = Number(els.dpi.value) || 200;
            var result = api.renderMark(activeKind, { fields: cleanFields, dpi: dpi });
            last = { kind: activeKind, fields: cleanFields, dpi: dpi, result: result, badItems: fields._badItems || [] };

            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = URL.createObjectURL(T.toBlob(result.png, 'image/png'));
            els.preview.src = previewUrl;
            els.preview.alt = activeKind === 'receipt' ? 'Generated OCR receipt preview' : 'Generated OCR text block preview';
            els.kindBadge.textContent = activeKind === 'receipt' ? 'Receipt' : 'Text block';
            els.sizeBadge.textContent = result.width + ' × ' + result.height + ' px';
            els.metaJson.textContent = JSON.stringify(result.meta, null, 2);

            var boxes = [];
            if (activeKind === 'receipt') {
                var meta = result.meta || {};
                boxes = [
                    ['Store', meta.store || ''],
                    ['Items', meta.items != null ? meta.items : '—'],
                    ['Subtotal', meta.subtotal != null ? meta.subtotal.toFixed(2) : '—'],
                    ['Tax', meta.tax != null ? meta.tax.toFixed(2) : '—'],
                    ['Total', meta.total != null ? meta.total.toFixed(2) : '—'],
                    ['Change', meta.change != null ? meta.change.toFixed(2) : '—'],
                    ['Resolution', dpi + ' DPI']
                ];
                els.truthBadge.textContent = (meta.lines ? meta.lines.length : 0) + ' lines';
            } else {
                var meta2 = result.meta || {};
                boxes = [
                    ['Kind', 'OCR text block'],
                    ['Lines', meta2.lineCount != null ? meta2.lineCount : '—'],
                    ['Max chars / line', meta2.maxChars != null ? meta2.maxChars : '—'],
                    ['Text size', (meta2.sizeMm != null ? meta2.sizeMm : '—') + ' mm'],
                    ['Page size', result.widthMm.toFixed(1) + ' × ' + result.heightMm.toFixed(1) + ' mm'],
                    ['Resolution', dpi + ' DPI']
                ];
                els.truthBadge.textContent = (meta2.lineCount || 0) + ' lines';
            }
            els.metaGrid.innerHTML = boxes.map(function (entry) {
                return '<div class="meta-box"><div class="meta-label">' + T.escapeHtml(entry[0]) +
                    '</div><div class="meta-value">' + T.escapeHtml(String(entry[1])) + '</div></div>';
            }).join('');

            var badNote = last.badItems.length ? ' Skipped malformed item line(s): ' + last.badItems.join(' / ') + '.' : '';
            T.setStatus(els.status, 'Rendered ' + (activeKind === 'receipt' ? 'receipt' : 'text block') +
                ' (' + result.widthMm.toFixed(1) + ' × ' + result.heightMm.toFixed(1) + ' mm at ' + dpi + ' DPI).' + badNote,
                last.badItems.length ? 'error' : 'ok');
        } catch (err) {
            T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            analytics.error('render_failed', String(err));
        }
    }

    var debouncedRender = T.debounce(render, 240);

    function selectKind(kind) {
        activeKind = kind;
        T.$all('.kind-panel').forEach(function (panel) {
            panel.hidden = panel.dataset.kind !== kind;
        });
        T.$all('.tab', els.kindTabs).forEach(function (tab) {
            var active = tab.dataset.value === kind;
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
            tab.classList.toggle('is-active', active);
        });
        render();
    }

    function randomizeReceipt() {
        var stores = [
            'SYMBOLGEN CORNER MARKET',
            'CODEPOOL GROCERY & DELI',
            'DEMO STREET FOODS',
            'SPECIMEN SUPERMARKET'
        ];
        var catalog = [
            ['TEST COLA 33CL', 1.25], ['TEST CHIPS 150G', 2.49], ['TEST WATER 1L', 0.80],
            ['TEST BREAD LOAF', 1.85], ['TEST APPLES 1KG', 2.60], ['TEST PASTA 500G', 1.40],
            ['TEST COFFEE 250G', 4.25], ['TEST SOAP BAR', 1.10], ['TEST MILK 1L', 1.35]
        ];
        function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
        var items = [];
        var count = 2 + Math.floor(Math.random() * 3);
        for (var i = 0; i < count; i++) {
            var product = pick(catalog);
            var qty = 1 + Math.floor(Math.random() * 3);
            items.push(product[0] + '|' + qty + '|' + product[1].toFixed(2));
        }
        document.getElementById('store').value = pick(stores);
        document.getElementById('receipt-items').value = items.join('\n');
        document.getElementById('tax-rate').value = pick(['0.05', '0.07', '0.08', '0.10']);
        document.getElementById('payment').value = String(20 + Math.floor(Math.random() * 3) * 10);
        document.getElementById('receipt-barcode').value = 'RECEIPT-' + String(Math.floor(Math.random() * 9000) + 1000);
        render();
    }

    function reset() {
        T.$all('[data-field]').forEach(function (input) {
            if (defaults[input.id] !== undefined) input.value = defaults[input.id];
        });
        els.dpi.value = defaults.dpi;
        render();
    }

    function bind() {
        T.$all('.tab', els.kindTabs).forEach(function (tab) {
            tab.addEventListener('click', function () { selectKind(tab.dataset.value); });
        });
        var debounced = T.debounce(render, 240);
        T.$all('.kind-panel').forEach(function (panel) {
            T.$all('[data-field]', panel).forEach(function (input) {
                var eventName = input.tagName === 'SELECT' ? 'change' : 'input';
                input.addEventListener(eventName, debounced);
            });
        });
        els.dpi.addEventListener('change', render);
        els.randomize.addEventListener('click', function () {
            if (activeKind === 'receipt') randomizeReceipt();
            else reset();
        });

        els.downloadPng.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('ocr-' + last.kind, 'png'), last.result.png, 'image/png');
        });
        els.downloadPdf.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('ocr-' + last.kind, 'pdf'), last.result.pdf, 'application/pdf');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('ocr-' + last.kind, 'json'), JSON.stringify({
                kind: last.kind,
                fields: last.fields,
                width: last.result.width,
                height: last.result.height,
                widthMm: last.result.widthMm,
                heightMm: last.result.heightMm,
                dpi: last.result.dpi,
                meta: last.result.meta
            }, null, 2), 'application/json');
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        cacheElements();
        cacheDefaults();
        bind();
        T.attachCopyButtons();
        analytics.ready();
        render();
    });
})();
