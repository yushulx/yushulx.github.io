/*
 * Art QR Code Generator — renders a stylised QR code through SymbolGen's
 * renderArtQr() and exposes the scannability report (contrast, warnings, logo).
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

    function cacheElements() {
        [
            'qr-text', 'ec-level', 'shape', 'finder-style', 'gap', 'gap-value', 'module-size',
            'quiet-zone', 'fg-color', 'gradient', 'fg-color-2', 'bg-color', 'finder-color',
            'preset-classic', 'preset-brand', 'status', 'ec-badge', 'size-badge', 'preview',
            'download-png', 'download-json', 'verdict-badge', 'meta-grid', 'warnings-box', 'report-json'
        ].forEach(function (id) {
            els[id.replace(/-([a-z0-9])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function buildRequest() {
        var text = els.qrText.value.trim();
        if (!text) throw new Error('Enter text or a URL to encode.');
        var moduleSize = Math.max(1, parseInt(els.moduleSize.value, 10) || 8);
        var quietZone = Math.max(0, parseInt(els.quietZone.value, 10));
        if (isNaN(quietZone)) quietZone = 4;
        var request = {
            text: text,
            ecLevel: els.ecLevel.value,
            shape: els.shape.value,
            finderStyle: els.finderStyle.value,
            gap: Number(els.gap.value),
            moduleSize: moduleSize,
            quietZone: quietZone,
            gradient: els.gradient.value,
            fgColor: els.fgColor.value,
            bgColor: els.bgColor.value,
            finderColor: els.finderColor.value
        };
        if (request.gradient !== 'none') request.fgColor2 = els.fgColor2.value;
        return request;
    }

    function render() {
        try {
            var api = T.requireSymbolGen();
            var request = buildRequest();
            var result = api.renderArtQr(request);
            last = { request: request, result: result };

            if (previewUrl) URL.revokeObjectURL(previewUrl);
            previewUrl = URL.createObjectURL(T.toBlob(result.png, 'image/png'));
            els.preview.src = previewUrl;

            var report = result.report || {};
            var scannable = report.scannable === true;
            els.ecBadge.textContent = 'EC ' + result.ecLevel;
            els.sizeBadge.textContent = result.width + ' × ' + result.height + ' px';
            els.verdictBadge.textContent = scannable ? 'Scannable' : 'Needs attention';
            els.verdictBadge.className = 'card-badge';
            els.verdictBadge.style.color = scannable ? '#1e7a4b' : '#b3261e';
            els.verdictBadge.style.borderColor = scannable ? '#9fd3b4' : '#f0c9c6';

            var boxes = [
                ['Error correction', result.ecLevel],
                ['Modules', result.modules + ' × ' + result.modules],
                ['Module size', result.moduleSize + ' px'],
                ['Quiet zone', result.quietZone + ' modules'],
                ['Contrast ratio', (report.contrastRatio != null ? report.contrastRatio.toFixed(2) : '—') + ' : 1'],
                ['Shape / finder', (report.shape || els.shape.value) + ' / ' + (report.finderStyle || els.finderStyle.value)]
            ];
            els.metaGrid.innerHTML = boxes.map(function (entry) {
                return '<div class="meta-box"><div class="meta-label">' + T.escapeHtml(entry[0]) +
                    '</div><div class="meta-value">' + T.escapeHtml(String(entry[1])) + '</div></div>';
            }).join('');

            var warnings = report.warnings || [];
            if (warnings.length) {
                els.warningsBox.innerHTML = '<div class="validation-errors"><strong>Scannability warnings</strong><ul>' +
                    warnings.map(function (w) { return '<li>' + T.escapeHtml(w) + '</li>'; }).join('') +
                    '</ul></div>';
            } else {
                els.warningsBox.innerHTML = '<p class="hint" style="color:#1e7a4b;">No scannability warnings for the current styling.</p>';
            }

            els.reportJson.textContent = JSON.stringify({
                request: request,
                geometry: {
                    width: result.width,
                    height: result.height,
                    moduleSize: result.moduleSize,
                    modules: result.modules,
                    quietZone: result.quietZone,
                    ecLevel: result.ecLevel
                },
                report: report
            }, null, 2);

            T.setStatus(els.status, scannable
                ? 'Rendered a ' + result.width + ' × ' + result.height + ' px art QR code — scannability check passed.'
                : 'Rendered with ' + warnings.length + ' scannability warning(s); review the report before printing.',
                scannable ? 'ok' : 'error');
        } catch (err) {
            T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            analytics.error('render_failed', String(err));
        }
    }

    var debouncedRender = T.debounce(render, 240);

    function syncGradientControl() {
        var enabled = els.gradient.value !== 'none';
        els.fgColor2.disabled = !enabled;
    }

    function applyPreset(kind) {
        if (kind === 'classic') {
            els.qrText.value = els.qrText.value || 'https://www.dynamsoft.com/codepool/demos/';
            els.ecLevel.value = 'H';
            els.shape.value = 'square';
            els.finderStyle.value = 'square';
            els.gap.value = '0';
            els.moduleSize.value = '8';
            els.quietZone.value = '4';
            els.gradient.value = 'none';
            els.fgColor.value = '#000000';
            els.bgColor.value = '#ffffff';
            els.finderColor.value = '#000000';
        } else {
            els.ecLevel.value = 'H';
            els.shape.value = 'rounded';
            els.finderStyle.value = 'rounded';
            els.gap.value = '0.12';
            els.moduleSize.value = '10';
            els.quietZone.value = '4';
            els.gradient.value = 'diagonal';
            els.fgColor.value = '#0f4c81';
            els.fgColor2.value = '#6d28d9';
            els.bgColor.value = '#ffffff';
            els.finderColor.value = '#0f4c81';
        }
        els.gapValue.textContent = els.gap.value;
        syncGradientControl();
        render();
    }

    function bind() {
        ['qr-text', 'ec-level', 'shape', 'finder-style', 'module-size', 'quiet-zone', 'fg-color',
            'fg-color-2', 'bg-color', 'finder-color'].forEach(function (id) {
            var el = document.getElementById(id);
            var eventName = el.tagName === 'SELECT' ? 'change' : 'input';
            el.addEventListener(eventName, debouncedRender);
        });
        els.gradient.addEventListener('change', function () {
            syncGradientControl();
            render();
        });
        els.gap.addEventListener('input', function () {
            els.gapValue.textContent = els.gap.value;
            debouncedRender();
        });
        els.presetClassic.addEventListener('click', function () { applyPreset('classic'); });
        els.presetBrand.addEventListener('click', function () { applyPreset('brand'); });

        els.downloadPng.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('art-qr', 'png'), last.result.png, 'image/png');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('art-qr-report', 'json'),
                JSON.stringify({
                    request: last.request,
                    geometry: {
                        width: last.result.width,
                        height: last.result.height,
                        moduleSize: last.result.moduleSize,
                        modules: last.result.modules,
                        quietZone: last.result.quietZone,
                        ecLevel: last.result.ecLevel
                    },
                    report: last.result.report
                }, null, 2), 'application/json');
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        cacheElements();
        bind();
        T.attachCopyButtons();
        analytics.ready();
        syncGradientControl();
        render();
    });
})();
