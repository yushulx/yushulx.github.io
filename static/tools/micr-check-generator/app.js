/*
 * MICR Check Generator — draws a specimen check with SymbolGen's
 * renderMark('micr') using E-13B or CMC-7 fixed-pitch strokes.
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
    var defaults = {};

    var FIELD_IDS = [
        'standard', 'routing', 'account', 'check-number', 'amount', 'currency', 'date',
        'bank-name', 'memo', 'payee', 'validate-routing'
    ];

    function cacheElements() {
        FIELD_IDS.concat([
            'dpi', 'randomize', 'reset', 'preview', 'status', 'micr-badge', 'size-badge',
            'valid-badge', 'download-png', 'download-pdf', 'download-json', 'meta-grid',
            'micr-line', 'meta-json', 'routing-hint'
        ]).forEach(function (id) {
            els[id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function captureDefaults() {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            defaults[id] = el.type === 'checkbox' ? el.checked : el.value;
        });
        defaults.dpi = els.dpi.value;
    }

    function abaCheckDigit(firstEight) {
        var weights = [3, 7, 1, 3, 7, 1, 3, 7];
        var sum = 0;
        for (var i = 0; i < 8; i++) sum += parseInt(firstEight.charAt(i), 10) * weights[i];
        return String((10 - (sum % 10)) % 10);
    }

    function routingValid(value) {
        if (!/^\d{9}$/.test(value)) return false;
        return abaCheckDigit(value.slice(0, 8)) === value.charAt(8);
    }

    function digits(n) {
        var out = '';
        for (var i = 0; i < n; i++) out += String(Math.floor(Math.random() * 10));
        return out;
    }

    function collectFields() {
        return {
            standard: els.standard.value,
            routing: els.routing.value.trim(),
            account: els.account.value.trim(),
            checkNumber: els.checkNumber.value.trim(),
            amount: els.amount.value.trim(),
            currency: els.currency.value.trim() || 'USD',
            date: els.date.value.trim(),
            bankName: els.bankName.value.trim(),
            memo: els.memo.value.trim(),
            payee: els.payee.value.trim(),
            validateRouting: els.validateRouting.checked
        };
    }

    function render() {
        try {
            var api = T.requireSymbolGen();
            var fields = collectFields();
            var dpi = Number(els.dpi.value) || 300;
            var result = api.renderMark('micr', { fields: fields, dpi: dpi });
            last = { fields: fields, dpi: dpi, result: result };

            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = URL.createObjectURL(T.toBlob(result.png, 'image/png'));
            els.preview.src = previewUrl;

            var meta = result.meta || {};
            var std = meta.standard === 'cmc7' ? 'CMC-7' : 'E-13B';
            els.micrBadge.textContent = std;
            els.sizeBadge.textContent = result.width + ' × ' + result.height + ' px';
            els.micrLine.textContent = meta.line || '';
            els.metaJson.textContent = JSON.stringify(meta, null, 2);

            var valid = meta.routingValid === true;
            els.validBadge.textContent = valid ? 'Routing valid' : 'Routing invalid';
            els.validBadge.className = 'card-badge';
            els.routingHint.textContent = routingValid(fields.routing)
                ? 'ABA check digit is valid (3-7-1 weights).'
                : (fields.validateRouting
                    ? 'Check digit mismatch — rendering will be rejected until it is fixed.'
                    : 'Check digit mismatch allowed for negative testing.');

            var box = meta.lineBoxMm || [];
            var boxes = [
                ['Standard', std],
                ['Character pitch', (meta.charPitchMm || 0).toFixed(3) + ' mm'],
                ['Routing valid', valid ? 'yes' : 'no'],
                ['Line box', box.length === 4
                    ? box[0].toFixed(1) + ', ' + box[1].toFixed(1) + ' mm · ' + box[2].toFixed(1) + ' × ' + box[3].toFixed(1) + ' mm'
                    : '—'],
                ['Characters', (meta.line || '').length],
                ['Resolution', dpi + ' DPI']
            ];
            els.metaGrid.innerHTML = boxes.map(function (entry) {
                var valueClass = entry[0] === 'Routing valid' ? (entry[1] === 'yes' ? ' is-ok' : ' is-err') : '';
                return '<div class="meta-box"><div class="meta-label">' + T.escapeHtml(entry[0]) +
                    '</div><div class="meta-value' + valueClass + '">' + T.escapeHtml(String(entry[1])) +
                    '</div></div>';
            }).join('');
            T.setStatus(els.status, 'Rendered ' + std + ' check (' + result.widthMm.toFixed(1) + ' × ' +
                result.heightMm.toFixed(1) + ' mm at ' + dpi + ' DPI).', 'ok');
        } catch (err) {
            T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            analytics.error('render_failed', String(err));
        }
    }

    var debouncedRender = T.debounce(render, 220);

    function randomize() {
        var banks = [
            'SYMBOLGEN TEST BANK, N.A.',
            'CODEPOOL SAVINGS BANK',
            'DEMO NATIONAL BANK',
            'SPECIMEN TRUST COMPANY'
        ];
        var firstEight = digits(8);
        els.routing.value = firstEight + abaCheckDigit(firstEight);
        els.account.value = digits(10);
        els.checkNumber.value = digits(4);
        els.amount.value = (Math.floor(Math.random() * 900) + 10) + '.' + digits(2);
        els.bankName.value = banks[Math.floor(Math.random() * banks.length)];
        els.payee.value = 'PAY TO THE ORDER OF: SPECIMEN PAYEE ' + digits(3);
        els.memo.value = 'TEST MEMO ' + digits(2);
        render();
    }

    function reset() {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            if (el.type === 'checkbox') el.checked = defaults[id];
            else el.value = defaults[id];
        });
        els.dpi.value = defaults.dpi;
        render();
    }

    function bind() {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            var eventName = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
            el.addEventListener(eventName, debouncedRender);
        });
        els.dpi.addEventListener('change', render);
        els.randomize.addEventListener('click', randomize);
        els.reset.addEventListener('click', reset);

        els.downloadPng.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('micr-check', 'png'), last.result.png, 'image/png');
        });
        els.downloadPdf.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('micr-check', 'pdf'), last.result.pdf, 'application/pdf');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('micr-check', 'json'),
                JSON.stringify({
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
