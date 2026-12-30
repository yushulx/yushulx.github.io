/*
 * Camera Calibration & Test Chart Generator — renders SymbolGen marks for
 * checkerboards, dot grids, ChArUco boards, SFR targets, greyscale/colour
 * charts, distortion grids and print quality gradient cards.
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
        checkerboard: 'Checkerboard',
        dots: 'Dot grid',
        charuco: 'ChArUco board',
        sfr: 'Slanted-edge SFR',
        grayscale: 'Grayscale & colour chart',
        distortion_grid: 'Distortion grid',
        quality_card: 'Print quality card'
    };

    var KIND_HINTS = {
        checkerboard: 'innerCorners lists the top-left corner of every inner square junction in millimetres; squareMm is the printed square edge.',
        dots: 'centers lists each circular dot centre in millimetres; spacingMm is the distance between dot centres.',
        charuco: 'markers lists every 4x4 marker with its id, origin and corner coordinates; the board uses the symbolgen-4x4-50 dictionary.',
        sfr: 'The slanted edge is rotated by angleDeg against a neutral background; measure the edge spread function from the PNG or PDF.',
        grayscale: 'The wedge steps run from 0 to 100% in equal increments; the 24 colour patches follow a standard X-Rite-style arrangement.',
        distortion_grid: 'intersections lists every grid crossing in millimetres; compare detected positions against these ideal points.',
        quality_card: 'cells lists each tile with its contrast and module size so you can correlate verifier or scanner output with the intended condition.'
    };

    var els = {};
    var activeKind = 'checkerboard';
    var last = null;
    var previewUrl = null;
    var defaults = {};

    function cacheElements() {
        [
            'chart-tabs', 'dpi', 'reset-chart', 'status', 'chart-badge', 'size-badge', 'meta-badge',
            'preview', 'download-png', 'download-pdf', 'download-json', 'meta-grid', 'meta-json', 'chart-hint'
        ].forEach(function (id) {
            els[id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function captureDefaults() {
        T.$all('.chart-panel').forEach(function (panel) {
            T.$all('[data-field]', panel).forEach(function (input) {
                defaults[input.id] = input.value;
            });
        });
    }

    function activePanel() {
        return document.querySelector('.chart-panel[data-kind="' + activeKind + '"]');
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
            var api = T.requireSymbolGen();
            var fields = collectFields();
            var dpi = Number(els.dpi.value) || 150;
            var result = api.renderMark(activeKind, { fields: fields, dpi: dpi });
            last = { kind: activeKind, fields: fields, dpi: dpi, result: result };

            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = URL.createObjectURL(T.toBlob(result.png, 'image/png'));
            els.preview.src = previewUrl;
            els.preview.alt = 'Generated ' + KIND_LABELS[activeKind] + ' preview';

            els.chartBadge.textContent = KIND_LABELS[activeKind];
            els.sizeBadge.textContent = result.width + ' × ' + result.height + ' px';
            els.chartHint.textContent = KIND_HINTS[activeKind];

            var meta = result.meta || {};
            var counts = [];
            ['innerCorners', 'centers', 'markers', 'intersections', 'cells', 'steps', 'patches'].forEach(function (key) {
                if (Array.isArray(meta[key])) counts.push(key + ': ' + meta[key].length);
            });
            els.metaBadge.textContent = counts.length ? counts[0] : 'meta';
            renderMetaSummary(meta, result, fields, dpi);
            els.metaJson.textContent = JSON.stringify(meta, null, 2);
            T.setStatus(els.status, 'Rendered ' + KIND_LABELS[activeKind] + ' (' +
                result.widthMm.toFixed(1) + ' × ' + result.heightMm.toFixed(1) + ' mm at ' + dpi + ' DPI).', 'ok');
        } catch (err) {
            T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            analytics.error('render_failed', String(err));
        }
    }

    function renderMetaSummary(meta, result, fields, dpi) {
        var boxes = [
            ['Chart', KIND_LABELS[activeKind]],
            ['Page size', result.widthMm.toFixed(1) + ' × ' + result.heightMm.toFixed(1) + ' mm'],
            ['Raster', result.width + ' × ' + result.height + ' px'],
            ['Resolution', dpi + ' DPI']
        ];
        var summaryKeys = {
            checkerboard: ['cols', 'rows', 'squareMm', 'marginMm'],
            dots: ['cols', 'rows', 'spacingMm', 'dotMm'],
            charuco: ['dictionary', 'squareMm', 'markerRatio'],
            sfr: ['sizeMm', 'angleDeg', 'backgroundLevel'],
            grayscale: ['widthMm', 'heightMm', 'grayscaleSteps'],
            distortion_grid: ['cols', 'rows', 'spacingMm'],
            quality_card: ['symbology', 'payload', 'cols', 'rows']
        };
        (summaryKeys[activeKind] || []).forEach(function (key) {
            if (fields[key] !== undefined && fields[key] !== '') {
                boxes.push([key, String(fields[key])]);
            }
        });
        ['innerCorners', 'centers', 'markers', 'intersections', 'cells'].forEach(function (key) {
            if (Array.isArray(meta[key])) boxes.push([key, meta[key].length + ' entries']);
        });

        els.metaGrid.innerHTML = boxes.map(function (entry) {
            return '<div class="meta-box"><div class="meta-label">' + T.escapeHtml(entry[0]) +
                '</div><div class="meta-value">' + T.escapeHtml(entry[1]) + '</div></div>';
        }).join('');
    }

    function selectKind(kind) {
        activeKind = kind;
        T.$all('.chart-panel').forEach(function (panel) {
            panel.hidden = panel.dataset.kind !== kind;
        });
        T.$all('.tab', els.chartTabs).forEach(function (tab) {
            var active = tab.dataset.value === kind;
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
            tab.classList.toggle('is-active', active);
        });
        render();
    }

    function bind() {
        T.$all('.tab', els.chartTabs).forEach(function (tab) {
            tab.addEventListener('click', function () { selectKind(tab.dataset.value); });
        });
        els.dpi.addEventListener('change', render);
        els.resetChart.addEventListener('click', function () {
            T.$all('[data-field]', activePanel()).forEach(function (input) {
                if (defaults[input.id] !== undefined) input.value = defaults[input.id];
            });
            render();
        });

        var debounced = T.debounce(render, 220);
        T.$all('.chart-panel').forEach(function (panel) {
            T.$all('[data-field]', panel).forEach(function (input) {
                var eventName = input.tagName === 'SELECT' ? 'change' : 'input';
                input.addEventListener(eventName, debounced);
            });
        });
        var qcSym = document.getElementById('qc-symbology');
        var qcPayload = document.getElementById('qc-payload');
        qcSym.addEventListener('change', function () {
            var defaultsBySym = { qrcode: 'QUALITY-CARD-0123456789' };
            var wanted = defaultsBySym[qcSym.value] || '0123456789';
            if (qcPayload.value === '0123456789' || qcPayload.value === 'QUALITY-CARD-0123456789') {
                qcPayload.value = wanted;
            }
            render();
        });

        els.downloadPng.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('chart-' + last.kind, 'png'), last.result.png, 'image/png');
        });
        els.downloadPdf.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('chart-' + last.kind, 'pdf'), last.result.pdf, 'application/pdf');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('chart-' + last.kind + '-geometry', 'json'),
                JSON.stringify({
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
        captureDefaults();
        bind();
        T.attachCopyButtons();
        analytics.ready();
        render();
    });
})();
