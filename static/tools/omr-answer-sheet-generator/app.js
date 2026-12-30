/*
 * OMR Answer Sheet Generator — lays out a synthetic OMR sheet with SymbolGen's
 * renderMark('omr') and exposes ground-truth JSON for scanner testing.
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
    var last = null;
    var previewUrl = null;
    var busy = false;

    function cacheElements() {
        [
            'title', 'questions', 'options', 'columns', 'page', 'bubble-shape', 'seed',
            'width-mm', 'height-mm', 'partial-ratio', 'dpi', 'answers',
            'randomize', 'reset', 'download-png', 'download-pdf', 'download-json',
            'preview', 'status', 'sheet-badge', 'size-badge', 'truth-badge',
            'meta-grid', 'truth-table', 'truth-json', 'custom-size-row'
        ].forEach(function (id) {
            els[id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function numberIn(value, min, max, fallback) {
        var n = parseInt(value, 10);
        if (!isFinite(n)) return fallback;
        return Math.min(max, Math.max(min, n));
    }

    function parseAnswers(text) {
        var map = {};
        var problems = [];
        String(text || '').split(/[\n,;]+/).forEach(function (part) {
            var item = part.trim();
            if (!item) return;
            var match = /^(\d+)\s*[:=]\s*([A-Ha-h])\s*$/.exec(item);
            if (!match) {
                problems.push(item);
                return;
            }
            map[String(parseInt(match[1], 10))] = match[2].toUpperCase();
        });
        return { answers: map, problems: problems };
    }

    function buildRequest() {
        var page = els.page.value;
        var parsed = parseAnswers(els.answers.value);
        var fields = {
            title: els.title.value.trim() || 'OMR ANSWER SHEET',
            questions: numberIn(els.questions.value, 1, 200, 20),
            options: numberIn(els.options.value, 2,8, 4),
            columns: numberIn(els.columns.value, 1, 4, 2),
            seed: els.seed.value.trim() || 'omr-demo',
            bubbleShape: els.bubbleShape.value,
            partialRatio: Number(els.partialRatio.value) || 0.45,
            page: page
        };
        if (page === 'custom') {
            fields.widthMm = Number(els.widthMm.value) || 210;
            fields.heightMm = Number(els.heightMm.value) || 297;
        }
        if (Object.keys(parsed.answers).length) fields.answers = parsed.answers;
        return {
            fields: fields,
            dpi: Number(els.dpi.value) || 150,
            problems: parsed.problems
        };
    }

    function showPreview(bytes) {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(T.toBlob(bytes, 'image/png'));
        els.preview.src = previewUrl;
    }

    function renderTruth(meta, fields, dpi) {
        var answers = meta.answers || [];
        els.metaGrid.innerHTML = '';
        var boxes = [
            ['Questions', meta.questions],
            ['Options', meta.options],
            ['Columns', meta.columns],
            ['Bubble shape', meta.bubbleShape],
            ['Bubble Ø', (meta.bubbleDiameterMm != null ? meta.bubbleDiameterMm.toFixed(2) : '—') + ' mm'],
            ['Row height', (meta.rowHeightMm != null ? meta.rowHeightMm.toFixed(2) : '—') + ' mm'],
            ['Resolution', dpi + ' DPI']
        ];
        boxes.forEach(function (entry) {
            var div = document.createElement('div');
            div.className = 'meta-box';
            div.innerHTML = '<div class="meta-label">' + T.escapeHtml(entry[0]) + '</div>' +
                '<div class="meta-value">' + T.escapeHtml(String(entry[1])) + '</div>';
            els.metaGrid.appendChild(div);
        });

        var tbody = els.truthTable.querySelector('tbody');
        var rows = answers.map(function (a) {
            var status = a.status || '';
            var cls = status === 'correct' || status === 'provided' || status === 'filled' ? 'badge-ok'
                : (status === 'wrong' ? 'badge-err' : (status === 'blank' ? 'badge-neutral' : 'badge-warn'));
            return '<tr>' +
                '<td>Q' + T.escapeHtml(a.number) + '</td>' +
                '<td>' + T.escapeHtml(a.correctOption) + '</td>' +
                '<td>' + T.escapeHtml(a.selected || '—') + '</td>' +
                '<td><span class="badge ' + cls + '">' + T.escapeHtml(status) + '</span></td>' +
                '</tr>';
        });
        tbody.innerHTML = rows.join('');

        var truth = {
            questions: meta.questions,
            options: meta.options,
            columns: meta.columns,
            seed: meta.seed,
            bubbleShape: meta.bubbleShape,
            bubbleDiameterMm: meta.bubbleDiameterMm,
            rowHeightMm: meta.rowHeightMm,
            answers: answers
        };
        els.truthJson.textContent = JSON.stringify(truth, null, 2);
        els.truthBadge.textContent = answers.length + ' rows';
        els.sheetBadge.textContent = (els.page.options[els.page.selectedIndex].textContent.split('—')[0].trim()) +
            ' · ' + meta.questions + ' questions';
    }

    function render() {
        if (busy) return;
        busy = true;
        try {
            var request = buildRequest();
            var api = T.requireSymbolGen();
            var result = api.renderMark('omr', { fields: request.fields, dpi: request.dpi });
            last = { result: result, request: request };
            showPreview(result.png);
            renderTruth(result.meta, request.fields, request.dpi);
            els.sizeBadge.textContent = result.width + ' × ' + result.height + ' px';
            if (request.problems.length) {
                T.setStatus(els.status, 'Ignored unreadable answer entries: ' + request.problems.join(', '), 'error');
            } else {
                T.setStatus(els.status, 'Rendered ' + result.width + ' × ' + result.height + ' px (' +
                    result.widthMm.toFixed(1) + ' × ' + result.heightMm.toFixed(1) + ' mm).', 'ok');
            }
        } catch (err) {
            T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            analytics.error('render_failed', String(err));
        } finally {
            busy = false;
        }
    }

    var debouncedRender = T.debounce(render, 260);

    function randomSeed() {
        els.seed.value = 'omr-' + Math.random().toString(36).slice(2, 10);
    }

    function bind() {
        var selects = ['options', 'columns', 'page', 'bubbleShape', 'dpi'];
        selects.forEach(function (id) {
            els[id].addEventListener('change', function () {
                if (id === 'page') {
                    els.customSizeRow.hidden = els.page.value !== 'custom';
                }
                render();
            });
        });
        ['title', 'questions', 'seed', 'widthMm', 'heightMm', 'partialRatio', 'answers'].forEach(function (id) {
            els[id].addEventListener('input', debouncedRender);
        });
        els.randomize.addEventListener('click', function () { randomSeed(); render(); });
        els.reset.addEventListener('click', function () { els.answers.value = ''; render(); });

        els.downloadPng.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('omr-answer-sheet', 'png'), last.result.png, 'image/png');
        });
        els.downloadPdf.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('omr-answer-sheet', 'pdf'), last.result.pdf, 'application/pdf');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('omr-answer-sheet-truth', 'json'),
                JSON.stringify({
                    fields: last.request.fields,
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
        bind();
        T.attachCopyButtons();
        analytics.ready();
        randomSeed();
        render();
    });
})();
