/*
 * Medical Label Generator — builds ISBT 128-style or HIBCC payloads through
 * SymbolGen's payload profiles, renders a barcode carrier and composes a
 * specimen label on a local canvas.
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
    var activeStandard = 'isbt128';
    var last = null;
    var renderToken = 0;
    var defaults = {};

    var FIELD_IDS = [
        'din', 'product-code', 'expiry', 'collection', 'abo', 'rh', 'lic', 'pcn',
        'expected-check', 'symbology'
    ];

    function cacheElements() {
        FIELD_IDS.concat([
            'standard-tabs', 'standard-badge', 'randomize', 'reset', 'status', 'label-canvas',
            'size-badge', 'check-badge', 'download-label', 'download-barcode', 'download-json',
            'payload-text', 'parsed-json', 'meta-grid'
        ]).forEach(function (id) {
            els[id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function captureDefaults() {
        FIELD_IDS.forEach(function (id) {
            defaults[id] = document.getElementById(id).value;
        });
    }

    function activePanel() {
        return document.querySelector('.standard-panel[data-kind="' + activeStandard + '"]');
    }

    function readFields() {
        if (activeStandard === 'isbt128') {
            return {
                din: els.din.value.trim().toUpperCase(),
                productCode: els.productCode.value.trim().toUpperCase(),
                expiryDate: els.expiry.value.trim(),
                collectionDate: els.collection.value.trim(),
                abo: els.abo.value,
                rh: els.rh.value
            };
        }
        var fields = {
            lic: els.lic.value.trim().toUpperCase(),
            productNumber: els.pcn.value.trim().toUpperCase()
        };
        var check = els.expectedCheck.value.trim().toUpperCase();
        if (check) fields.checkCharacter = check;
        return fields;
    }

    function barcodeOptions(payload, symbology) {
        if (symbology === 'code128') {
            return { symbology: 'code128', text: payload, scale: 2.2, height: 18, includetext: false, paddingwidth: 12, paddingheight: 12, backgroundcolor: 'FFFFFF' };
        }
        if (symbology === 'code39') {
            return { symbology: 'code39', text: payload, scale: 2.6, height: 18, includetext: false, paddingwidth: 12, paddingheight: 12, backgroundcolor: 'FFFFFF' };
        }
        if (symbology === 'qrcode') {
            return { symbology: 'qrcode', text: payload, scale: 5, ecLevel: 'M', paddingwidth: 4, paddingheight: 4, backgroundcolor: 'FFFFFF' };
        }
        return { symbology: 'datamatrix', text: payload, scale: 5, paddingwidth: 4, paddingheight: 4, backgroundcolor: 'FFFFFF' };
    }

    function fitRect(iw, ih, maxW, maxH) {
        var scale = Math.min(maxW / iw, maxH / ih);
        var w = Math.round(iw * scale);
        var h = Math.round(ih * scale);
        return { w: w, h: h, x: Math.round((maxW - w) / 2), y: Math.round((maxH - h) / 2) };
    }

    function drawLabel(fields, payload, parsed, symbology, barcodeImg) {
        var canvas = els.labelCanvas;
        var ctx = canvas.getContext('2d');
        var W = canvas.width;
        var H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#1f1f23';
        ctx.lineWidth = 4;
        ctx.strokeRect(18, 18, W - 36, H - 36);

        // Header.
        ctx.fillStyle = activeStandard === 'isbt128' ? '#17524a' : '#1c3554';
        ctx.fillRect(18, 18, W - 36, 96);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(activeStandard === 'isbt128' ? 'ISBT 128 DATA CONTENT · SPECIMEN' : 'HIBCC PRIMARY DATA · SPECIMEN', 42, 78);
        ctx.font = '18px Arial, sans-serif';
        ctx.fillStyle = '#d7e6e4';
        ctx.fillText('NOT FOR CLINICAL USE · SYNTHETIC TEST LABEL', 44, 102);

        // Human-readable block.
        var y = 168;
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 18px Arial, sans-serif';
        if (activeStandard === 'isbt128') {
            ctx.fillText('DONATION IDENTIFICATION NUMBER', 48, y);
            ctx.fillStyle = '#1f1f23';
            ctx.font = 'bold 52px "Courier New", Courier, monospace';
            ctx.fillText(fields.din, 46, y + 56);
            y += 108;
            ctx.fillStyle = '#606060';
            ctx.font = 'bold 18px Arial, sans-serif';
            ctx.fillText('PRODUCT CODE', 48, y);
            ctx.fillText('EXPIRY', 330, y);
            ctx.fillText('ABO / Rh', 560, y);
            ctx.fillStyle = '#1f1f23';
            ctx.font = 'bold 34px Arial, sans-serif';
            ctx.fillText(fields.productCode, 48, y + 42);
            ctx.fillText(fields.expiryDate, 330, y + 42);
            var blood = (fields.abo || '') + (fields.rh || '');
            ctx.fillText(blood || '—', 560, y + 42);
            y += 68;
            if (fields.collectionDate) {
                ctx.fillStyle = '#606060';
                ctx.font = 'bold 18px Arial, sans-serif';
                ctx.fillText('COLLECTED', 48, y);
                ctx.fillStyle = '#1f1f23';
                ctx.font = 'bold 28px Arial, sans-serif';
                ctx.fillText(fields.collectionDate, 48, y + 34);
                y += 50;
            }
        } else {
            ctx.fillText('LABELER IDENTIFICATION CODE', 48, y);
            ctx.fillText('PRODUCT / CATALOG NUMBER', 330, y);
            ctx.fillText('CHECK', 790, y);
            ctx.fillStyle = '#1f1f23';
            ctx.font = 'bold 46px "Courier New", Courier, monospace';
            ctx.fillText(parsed.lic || fields.lic, 46, y + 54);
            ctx.fillText(parsed.productNumber || fields.productNumber, 330, y + 54);
            ctx.fillText(parsed.checkCharacter || '—', 790, y + 54);
            y += 96;
            ctx.fillStyle = '#606060';
            ctx.font = 'bold 18px Arial, sans-serif';
            ctx.fillText('PRIMARY DATA STRING', 48, y);
            ctx.fillStyle = '#1f1f23';
            ctx.font = 'bold 26px "Courier New", Courier, monospace';
            ctx.fillText(payload, 48, y + 34);
            y += 52;
        }

        // Barcode panel.
        var panelTop = Math.max(y + 8, 380);
        ctx.fillStyle = '#f7f8fa';
        ctx.fillRect(44, panelTop, W - 88, H - panelTop - 96);
        ctx.strokeStyle = '#d0d3d8';
        ctx.lineWidth = 2;
        ctx.strokeRect(44, panelTop, W - 88, H - panelTop - 96);
        var availW = W - 140;
        var availH = H - panelTop - 136;
        var area = fitRect(barcodeImg.naturalWidth || barcodeImg.width, barcodeImg.naturalHeight || barcodeImg.height, availW, availH);
        ctx.drawImage(barcodeImg, 44 + 70 + area.x, panelTop + 20 + area.y, area.w, area.h);

        // Footer band and HRI.
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 20px "Courier New", Courier, monospace';
        ctx.fillText(payload.length > 62 ? payload.slice(0, 59) + '...' : payload, 46, H - 54);
        ctx.textAlign = 'right';
        ctx.font = 'bold 17px Arial, sans-serif';
        ctx.fillText('SPECIMEN · ' + symbology.toUpperCase(), W - 46, H - 54);
        ctx.textAlign = 'left';
    }

    function renderMeta(fields, payload, parsed, barcodeSize, symbology) {
        els.payloadText.textContent = payload;
        els.parsedJson.textContent = JSON.stringify(parsed, null, 2);
        els.standardBadge.textContent = activeStandard === 'isbt128' ? 'ISBT 128' : 'HIBCC';
        els.payloadBadge = els.checkBadge;
        var ok = parsed.ok !== false;
        els.checkBadge.textContent = activeStandard === 'isbt128'
            ? (ok ? 'check ' + (parsed.checkValue || '') : 'invalid')
            : (ok ? 'check ' + (parsed.checkCharacter || '') : 'invalid');
        els.sizeBadge.textContent = symbology.toUpperCase() + ' · ' + barcodeSize.width + ' × ' + barcodeSize.height + ' px';

        var boxes = [
            ['Standard', activeStandard === 'isbt128' ? 'ISBT 128 style' : 'HIBCC'],
            ['Payload', payload.length + ' chars'],
            ['Barcode', symbology.toUpperCase() + ' ' + barcodeSize.width + '×' + barcodeSize.height],
            ['Check', activeStandard === 'isbt128'
                ? 'value ' + (parsed.checkValue != null ? parsed.checkValue : '—') + (parsed.checkValid !== false ? ' (valid)' : ' (invalid)')
                : 'char ' + (parsed.checkCharacter || '—') + (parsed.checkValid !== false ? ' (valid)' : ' (invalid)')]
        ];
        if (activeStandard === 'isbt128' && parsed.fields) {
            boxes.push(['DIN', parsed.fields.din || '']);
            boxes.push(['Product', parsed.fields.productCode || '']);
            boxes.push(['Expiry', parsed.fields.expiryDate || '']);
        } else if (activeStandard === 'hibcc') {
            boxes.push(['LIC', parsed.lic || fields.lic || '']);
            boxes.push(['Product number', parsed.productNumber || fields.productNumber || '']);
        }
        els.metaGrid.innerHTML = boxes.map(function (entry) {
            return '<div class="meta-box"><div class="meta-label">' + T.escapeHtml(entry[0]) +
                '</div><div class="meta-value">' + T.escapeHtml(String(entry[1])) + '</div></div>';
        }).join('');
    }

    function render() {
        var token = ++renderToken;
        try {
            var fields = readFields();
            var api = T.requireSymbolGen();
            var payload = api.buildPayload(activeStandard, fields);
            var parsed = api.parsePayload(activeStandard, payload);
            var symbology = els.symbology.value;
            var barcodePng = api.toPng(barcodeOptions(payload, symbology));
            T.imageFromBytes(barcodePng).then(function (img) {
                if (token !== renderToken) return;
                drawLabel(fields, payload, parsed, symbology, img);
                var width = img.naturalWidth || img.width;
                var height = img.naturalHeight || img.height;
                last = { standard: activeStandard, fields: fields, payload: payload, parsed: parsed, symbology: symbology, barcodePng: barcodePng, barcodeSize: { width: width, height: height } };
                renderMeta(fields, payload, parsed, { width: width, height: height }, symbology);
                var checkOk = activeStandard === 'isbt128'
                    ? (parsed.checkValue != null)
                    : (parsed.checkValid !== false);
                T.setStatus(els.status, 'Built ' + (activeStandard === 'isbt128' ? 'ISBT 128-style' : 'HIBCC') +
                    ' payload (' + payload.length + ' characters) with a ' + symbology + ' carrier.', checkOk ? 'ok' : 'error');
            }).catch(function (err) {
                if (token !== renderToken) return;
                T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            });
        } catch (err) {
            T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            analytics.error('render_failed', String(err));
        }
    }

    var debouncedRender = T.debounce(render, 240);

    function selectStandard(kind) {
        activeStandard = kind;
        T.$all('.standard-panel').forEach(function (panel) {
            panel.hidden = panel.dataset.kind !== kind;
        });
        T.$all('.tab', els.standardTabs).forEach(function (tab) {
            var active = tab.dataset.value === kind;
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
            tab.classList.toggle('is-active', active);
        });
        render();
    }

    function randomDigits(n) {
        var s = '';
        for (var i = 0; i < n; i++) s += String(Math.floor(Math.random() * 10));
        return s;
    }

    function randomAlnum(n) {
        var set = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        var s = '';
        for (var i = 0; i < n; i++) s += set.charAt(Math.floor(Math.random() * set.length));
        return s;
    }

    function randomize() {
        if (activeStandard === 'isbt128') {
            els.din.value = 'A' + randomDigits(12);
            els.productCode.value = 'E' + randomDigits(2) + randomAlnum(1) + randomDigits(1) + randomAlnum(1) + randomDigits(1);
            els.productCode.value = els.productCode.value.slice(0, 7);
            els.expiry.value = '27' + ('0' + (Math.floor(Math.random() * 12) + 1)).slice(-2) +
                ('0' + (Math.floor(Math.random() * 27) + 1)).slice(-2);
            els.collection.value = '26' + ('0' + (Math.floor(Math.random() * 12) + 1)).slice(-2) +
                ('0' + (Math.floor(Math.random() * 27) + 1)).slice(-2);
            els.abo.value = ['A', 'B', 'AB', 'O'][Math.floor(Math.random() * 4)];
            els.rh.value = Math.random() < 0.5 ? '+' : '-';
        } else {
            var licLetters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
            els.lic.value = licLetters.charAt(Math.floor(Math.random() * licLetters.length)) + randomDigits(3);
            els.pcn.value = randomAlnum(9);
            els.expectedCheck.value = '';
        }
        render();
    }

    function reset() {
        FIELD_IDS.forEach(function (id) {
            document.getElementById(id).value = defaults[id];
        });
        render();
    }

    function bind() {
        T.$all('.tab', els.standardTabs).forEach(function (tab) {
            tab.addEventListener('click', function () { selectStandard(tab.dataset.value); });
        });
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            var eventName = el.tagName === 'SELECT' ? 'change' : 'input';
            el.addEventListener(eventName, debouncedRender);
        });
        els.symbology.addEventListener('change', render);
        els.randomize.addEventListener('click', randomize);
        els.reset.addEventListener('click', reset);

        els.downloadLabel.addEventListener('click', function () {
            if (!last) return;
            els.labelCanvas.toBlob(function (blob) {
                if (blob) T.downloadBlob(T.timestampName('medical-label-' + last.standard, 'png'), blob);
            }, 'image/png');
        });
        els.downloadBarcode.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('medical-barcode-' + last.standard, 'png'), last.barcodePng, 'image/png');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('medical-label-' + last.standard, 'json'), JSON.stringify({
                standard: last.standard,
                fields: last.fields,
                payload: last.payload,
                parsed: last.parsed,
                barcode: {
                    symbology: last.symbology,
                    width: last.barcodeSize.width,
                    height: last.barcodeSize.height
                }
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
