/*
 * Document Security Mark Generator — draws specimen stamps, seeded cursive
 * signatures and microtext lines with SymbolGen's renderMark().
 */
(function () {
    'use strict';

    var T = window.SymbolGenTools;
    var analytics = window.DemoAnalytics || {
        ready: function () { }, error: function () { }, start: function () { },
        success: function () { }, fail: function () { }, action: function () { },
        trialClick: function () { }
    };

    var KIND_LABELS = {
        stamp: 'Stamp',
        signature: 'Signature',
        microtext: 'Microtext'
    };

    var els = {};
    var activeKind = 'stamp';
    var last = null;
    var previewUrl = null;
    var defaults = {};

    function cacheElements() {
        [
            'kind-tabs', 'kind-badge', 'dpi', 'randomize', 'status', 'preview', 'size-badge',
            'download-png', 'download-pdf', 'download-json', 'meta-badge', 'meta-grid', 'meta-json'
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
        return fields;
    }

    function render() {
        try {
            var fields = collectFields();
            var api = T.requireSymbolGen();
            var dpi = Number(els.dpi.value) || 300;
            var result = api.renderMark(activeKind, { fields: fields, dpi: dpi });
            last = { kind: activeKind, fields: fields, dpi: dpi, result: result };

            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = URL.createObjectURL(T.toBlob(result.png, 'image/png'));
            els.preview.src = previewUrl;
            els.preview.alt = 'Generated ' + KIND_LABELS[activeKind].toLowerCase() + ' preview';
            els.kindBadge.textContent = KIND_LABELS[activeKind];
            els.sizeBadge.textContent = result.width + ' × ' + result.height + ' px';
            els.metaJson.textContent = JSON.stringify(result.meta, null, 2);

            var meta = result.meta || {};
            var boxes = [
                ['Kind', KIND_LABELS[activeKind]],
                ['Page size', result.widthMm.toFixed(1) + ' × ' + result.heightMm.toFixed(1) + ' mm'],
                ['Raster', result.width + ' × ' + result.height + ' px'],
                ['Resolution', dpi + ' DPI']
            ];
            if (activeKind === 'signature') {
                boxes.push(['Seed', meta.seed || fields.seed || '']);
                if (Array.isArray(meta.strokes)) boxes.push(['Strokes', meta.strokes.length]);
            } else if (activeKind === 'microtext') {
                boxes.push(['Character height', (meta.charHeightMm != null ? meta.charHeightMm : fields.charHeightMm) + ' mm']);
                if (Array.isArray(meta.lines)) boxes.push(['Lines', meta.lines.length]);
            } else if (activeKind === 'stamp') {
                boxes.push(['Top text', fields.topText || '']);
                boxes.push(['Centre text', fields.centerText || '']);
            }
            els.metaGrid.innerHTML = boxes.map(function (entry) {
                return '<div class="meta-box"><div class="meta-label">' + T.escapeHtml(entry[0]) +
                    '</div><div class="meta-value">' + T.escapeHtml(String(entry[1])) + '</div></div>';
            }).join('');
            els.metaBadge.textContent = dpi + ' DPI';
            T.setStatus(els.status, 'Rendered ' + KIND_LABELS[activeKind].toLowerCase() + ' (' +
                result.widthMm.toFixed(1) + ' × ' + result.heightMm.toFixed(1) + ' mm at ' + dpi + ' DPI).', 'ok');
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
        els.dpi.value = kind === 'microtext' ? '600' : '300';
        render();
    }

    function bind() {
        T.$all('.tab', els.kindTabs).forEach(function (tab) {
            tab.addEventListener('click', function () { selectKind(tab.dataset.value); });
        });
        T.$all('.kind-panel').forEach(function (panel) {
            T.$all('[data-field]', panel).forEach(function (input) {
                input.addEventListener('input', debouncedRender);
            });
        });
        els.dpi.addEventListener('change', render);
        els.randomize.addEventListener('click', function () {
            if (activeKind === 'signature') {
                document.getElementById('sig-seed').value = 'sig-' + Math.random().toString(36).slice(2, 10);
                render();
            } else if (activeKind === 'stamp') {
                var suffix = String(Math.floor(Math.random() * 90) + 10);
                document.getElementById('st-top').value = 'SYMBOLGEN TEST AUTHORITY ' + suffix;
                render();
            } else {
                var words = ['SPECIMEN ', 'VOID ', 'COPY ', 'TEST DOCUMENT ', 'SAMPLE '];
                document.getElementById('mt-text').value = words[Math.floor(Math.random() * words.length)];
                render();
            }
        });

        els.downloadPng.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName(last.kind, 'png'), last.result.png, 'image/png');
        });
        els.downloadPdf.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName(last.kind, 'pdf'), last.result.pdf, 'application/pdf');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName(last.kind, 'json'), JSON.stringify({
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
