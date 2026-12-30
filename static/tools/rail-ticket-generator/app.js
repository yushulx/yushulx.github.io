/*
 * Rail Ticket Generator — builds and parses a UIC 918.3 / TAP TSI ticket
 * container with SymbolGen's `uic9183` payload profile and composes a
 * specimen ticket card on a local canvas.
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
    var renderToken = 0;
    var defaults = {};

    var FIELD_IDS = [
        'company-code', 'ticket-key', 'edition-time', 'edition-language', 'second-language',
        'flag-international', 'flag-agent', 'flag-specimen', 'extra-id', 'extra-version', 'extra-data',
        'symbology'
    ];

    function cacheElements() {
        FIELD_IDS.concat([
            'layout-table', 'randomize', 'reset', 'status', 'ticket-canvas', 'size-badge',
            'header-badge', 'record-badge', 'download-ticket', 'download-barcode', 'download-txt',
            'download-json', 'payload-text', 'parsed-json', 'meta-grid'
        ]).forEach(function (id) {
            els[id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function captureDefaults() {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            defaults[id] = el.type === 'checkbox' ? el.checked : el.value;
        });
        defaults.layout = T.$all('#layout-table tbody tr').map(function (row) {
            return T.$all('[data-layout]', row).map(function (input) { return input.value; });
        });
    }

    function readFields() {
        var fields = {
            companyCode: els.companyCode.value.trim(),
            ticketKey: els.ticketKey.value.trim().toUpperCase(),
            editionTime: els.editionTime.value.trim(),
            international: els.flagInternational.checked,
            agent: els.flagAgent.checked,
            specimen: els.flagSpecimen.checked,
            editionLanguage: els.editionLanguage.value.trim().toLowerCase(),
            secondLanguage: els.secondLanguage.value.trim().toLowerCase()
        };
        var layoutFields = [];
        T.$all('#layout-table tbody tr').forEach(function (row) {
            var values = {};
            T.$all('[data-layout]', row).forEach(function (input) {
                var key = input.dataset.layout;
                if (key === 'text') values.text = input.value.trim();
                else values[key] = parseInt(input.value, 10);
            });
            if (values.text) layoutFields.push(values);
        });
        if (!layoutFields.length) throw new Error('Add at least one layout field with text.');
        fields.layout = { standard: 'RCT2', fields: layoutFields };

        var extraId = els.extraId.value.trim().toUpperCase();
        var extraData = els.extraData.value.trim();
        if (extraId && extraData) {
            var version = els.extraVersion.value.trim() || '01';
            fields.extraRecords = [{ id: extraId, version: version, data: extraData }];
        }
        return fields;
    }

    function barcodeOptions(payload, symbology) {
        if (symbology === 'azteccode') {
            return { symbology: 'azteccode', text: payload, scale: 4, paddingwidth: 4, paddingheight: 4, backgroundcolor: 'FFFFFF' };
        }
        if (symbology === 'pdf417') {
            return { symbology: 'pdf417', text: payload, scale: 3, columns: 10, ecLevel: 3, paddingwidth: 8, paddingheight: 10, backgroundcolor: 'FFFFFF' };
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

    function drawTicket(fields, payload, parsed, symbology, barcodeImg) {
        var canvas = els.ticketCanvas;
        var ctx = canvas.getContext('2d');
        var W = canvas.width;
        var H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#1f1f23';
        ctx.lineWidth = 4;
        ctx.strokeRect(20, 20, W - 40, H - 40);

        // Header.
        ctx.fillStyle = '#1c3554';
        ctx.fillRect(20, 20, W - 40, 104);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 38px Arial, sans-serif';
        ctx.fillText('RAIL TICKET', 48, 82);
        ctx.font = '20px Arial, sans-serif';
        ctx.fillStyle = '#c9d8ea';
        ctx.fillText('UIC 918.3 / TAP TSI DATA CONTAINER', 300, 80);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 45px Arial, sans-serif';
        ctx.fillText(fields.companyCode || '0080', W - 48, 82);
        ctx.font = '18px Arial, sans-serif';
        ctx.fillStyle = '#c9d8ea';
        ctx.fillText('SPECIMEN · NOT VALID FOR TRAVEL', W - 48, 108);
        ctx.textAlign = 'left';

        // Summary strip.
        var header = (parsed && parsed.header) || {};
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('TICKET KEY', 48, 162);
        ctx.fillText('EDITION', 420, 162);
        ctx.fillText('LANGUAGES', 760, 162);
        ctx.fillText('FLAGS', 1010, 162);
        ctx.fillStyle = '#1f1f23';
        ctx.font = 'bold 24px "Courier New", Courier, monospace';
        ctx.fillText(String(header.ticketKey || fields.ticketKey || ''), 48, 194);
        ctx.fillText(String(header.editionDateTime || header.editionTime || fields.editionTime || ''), 420, 194);
        ctx.fillText((header.editionLanguage || fields.editionLanguage || '') + ' / ' + (header.secondLanguage || fields.secondLanguage || ''), 760, 194);
        var flags = header.flags != null ? header.flags : ((fields.international ? 1 : 0) | (fields.agent ? 2 : 0) | (fields.specimen ? 4 : 0));
        ctx.fillText(String(flags), 1010, 194);

        // RCT2 layout grid.
        var gridX = 48;
        var gridY = 222;
        var gridW = W - 96;
        var gridH = 356;
        ctx.strokeStyle = '#d7dbe2';
        ctx.lineWidth = 1;
        ctx.strokeRect(gridX, gridY, gridW, gridH);
        var lineH = gridH / 15;
        var colW = gridW / 72;
        ctx.strokeStyle = '#eef0f3';
        for (var line = 1; line < 15; line++) {
            ctx.beginPath();
            ctx.moveTo(gridX, gridY + line * lineH);
            ctx.lineTo(gridX + gridW, gridY + line * lineH);
            ctx.stroke();
        }
        var layout = (parsed && parsed.layout) || {};
        var layoutFields = layout.fields || [];
        if (!layoutFields.length && fields.layout) layoutFields = fields.layout.fields;
        layoutFields.forEach(function (field) {
            var l = Number(field.line) || 0;
            var c = Number(field.column) || 0;
            var h = Number(field.height) || 1;
            var text = String(field.text || '');
            var x = gridX + c * colW + 4;
            var y = gridY + l * lineH + (h * lineH) / 2 + 2;
            var size = Math.max(12, Math.min(26, Math.round(lineH * h * 0.52)));
            ctx.fillStyle = field.format === 1 ? '#1c3554' : '#1f1f23';
            ctx.font = (field.format === 1 ? 'bold ' : '') + size + 'px "Courier New", Courier, monospace';
            ctx.fillText(text, x, y);
        });

        // Barcode strip.
        ctx.fillStyle = '#f7f8fa';
        ctx.fillRect(48, 590, W - 96, 160);
        ctx.strokeStyle = '#d0d3d8';
        ctx.lineWidth = 2;
        ctx.strokeRect(48, 590, W - 96, 160);
        var area = fitRect(barcodeImg.naturalWidth || barcodeImg.width, barcodeImg.naturalHeight || barcodeImg.height, W - 220, 140);
        ctx.drawImage(barcodeImg, 120 + area.x, 598 + area.y, area.w, area.h);
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 16px Arial, sans-serif';
        ctx.fillText('SPECIMEN · ' + symbology.toUpperCase() + ' · ' + payload.length + ' CHARS', 64, 740);
        ctx.textAlign = 'right';
        ctx.fillText('U_HEAD010053', W - 64, 740);
        ctx.textAlign = 'left';
    }

    function renderMeta(fields, payload, parsed, symbology, barcodeSize) {
        els.payloadText.textContent = payload;
        els.parsedJson.textContent = JSON.stringify(parsed, null, 2);
        els.headerBadge.textContent = 'U_HEAD · RCT2';
        els.recordBadge.textContent = (parsed.recordCount || 0) + ' records';
        els.sizeBadge.textContent = symbology.toUpperCase() + ' · ' + barcodeSize.width + ' × ' + barcodeSize.height + ' px';

        var header = parsed.header || {};
        var boxes = [
            ['Records', parsed.recordCount || 0],
            ['Company', header.companyCode || fields.companyCode || ''],
            ['Ticket key', header.ticketKey || fields.ticketKey || ''],
            ['Edition time', header.editionDateTime || header.editionTime || fields.editionTime || ''],
            ['Flags', String(header.flags != null ? header.flags : '')],
            ['Languages', (header.editionLanguage || '') + ' / ' + (header.secondLanguage || '')],
            ['Layout fields', (parsed.layout && parsed.layout.fieldCount) || 0],
            ['Barcode', symbology.toUpperCase() + ' ' + barcodeSize.width + '×' + barcodeSize.height]
        ];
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
            var payload = api.buildPayload('uic9183', fields);
            var parsed = api.parsePayload('uic9183', payload);
            var symbology = els.symbology.value;
            var barcodePng = api.toPng(barcodeOptions(payload, symbology));
            T.imageFromBytes(barcodePng).then(function (img) {
                if (token !== renderToken) return;
                drawTicket(fields, payload, parsed, symbology, img);
                var width = img.naturalWidth || img.width;
                var height = img.naturalHeight || img.height;
                last = { fields: fields, payload: payload, parsed: parsed, symbology: symbology, barcodePng: barcodePng, barcodeSize: { width: width, height: height } };
                renderMeta(fields, payload, parsed, symbology, last.barcodeSize);
                if (parsed.ok === false || (parsed.errors && parsed.errors.length)) {
                    T.setStatus(els.status, 'Ticket built but parse reported issues: ' + JSON.stringify(parsed.errors || []), 'error');
                } else {
                    T.setStatus(els.status, 'Built ' + (parsed.recordCount || 0) + '-record UIC 918.3 container (' + payload.length + ' characters) with a ' + symbology + ' barcode.', 'ok');
                }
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

    function randomize() {
        var digits = '';
        for (var i = 0; i < 12; i++) digits += String(Math.floor(Math.random() * 10));
        var letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        var key = '';
        for (var j = 0; j < 18; j++) key += letters.charAt(Math.floor(Math.random() * letters.length));
        els.ticketKey.value = key;
        els.editionTime.value = '31122026' + ('0' + Math.floor(Math.random() * 24)).slice(-2) + ('0' + Math.floor(Math.random() * 60)).slice(-2);
        render();
    }

    function reset() {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            if (el.type === 'checkbox') el.checked = defaults[id];
            else el.value = defaults[id];
        });
        T.$all('#layout-table tbody tr').forEach(function (row, index) {
            T.$all('[data-layout]', row).forEach(function (input, col) {
                input.value = defaults.layout[index][col];
            });
        });
        render();
    }

    function bind() {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            var eventName = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
            el.addEventListener(eventName, el.type === 'checkbox' ? render : debouncedRender);
        });
        T.$all('#layout-table input').forEach(function (input) {
            input.addEventListener('input', debouncedRender);
        });
        els.symbology.addEventListener('change', render);
        els.randomize.addEventListener('click', randomize);
        els.reset.addEventListener('click', reset);

        els.downloadTicket.addEventListener('click', function () {
            if (!last) return;
            els.ticketCanvas.toBlob(function (blob) {
                if (blob) T.downloadBlob(T.timestampName('rail-ticket', 'png'), blob);
            }, 'image/png');
        });
        els.downloadBarcode.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('rail-ticket-barcode', 'png'), last.barcodePng, 'image/png');
        });
        els.downloadTxt.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('rail-ticket', 'txt'), last.payload, 'text/plain;charset=utf-8');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('rail-ticket', 'json'), JSON.stringify({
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
