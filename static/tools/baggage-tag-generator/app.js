/*
 * Baggage Tag Generator — composes a specimen airline baggage tag with a
 * BSM-style test payload encoded by SymbolGen (PDF417, Code 128, QR, Data Matrix).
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
        'carrier', 'airline-numeric', 'flight-number', 'flight-date', 'origin', 'destination',
        'tag-number', 'passenger', 'pnr', 'weight', 'pieces', 'cabin-class', 'symbology'
    ];

    function cacheElements() {
        FIELD_IDS.concat([
            'randomize', 'reset', 'tag-canvas', 'status', 'route-badge', 'size-badge', 'payload-badge',
            'download-png', 'download-barcode', 'download-json', 'bsm-payload', 'meta-grid', 'julian-hint'
        ]).forEach(function (id) {
            els[id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function captureDefaults() {
        FIELD_IDS.forEach(function (id) {
            defaults[id] = document.getElementById(id).value;
        });
    }

    function julianDate(isoDate) {
        var parts = String(isoDate || '').split('-');
        if (parts.length !== 3) return null;
        var y = parseInt(parts[0], 10);
        var m = parseInt(parts[1], 10);
        var d = parseInt(parts[2], 10);
        var date = new Date(Date.UTC(y, m - 1, d));
        if (isNaN(date.getTime())) return null;
        var start = Date.UTC(y, 0, 0);
        var day = Math.floor((date.getTime() - start) / 86400000);
        if (day < 1 || day > 366) return null;
        return { day: day, padded: ('00' + day).slice(-3), iso: parts.join('-') };
    }

    function readFields() {
        var carrier = els.carrier.value.trim().toUpperCase();
        var numeric = els.airlineNumeric.value.trim();
        var flight = els.flightNumber.value.trim();
        var origin = els.origin.value.trim().toUpperCase();
        var destination = els.destination.value.trim().toUpperCase();
        var tag = els.tagNumber.value.trim();
        var passenger = els.passenger.value.trim().toUpperCase();
        var pnr = els.pnr.value.trim().toUpperCase();
        var weight = Number(els.weight.value);
        var pieces = parseInt(els.pieces.value, 10) || 1;
        var cabin = els.cabinClass.value;
        var symbology = els.symbology.value;

        if (!/^[A-Z0-9]{2}$/.test(carrier)) throw new Error('Airline code must be two letters or digits, for example AC.');
        if (!/^\d{3}$/.test(numeric)) throw new Error('Airline numeric code must be three digits, for example 014.');
        if (!/^\d{1,4}$/.test(flight)) throw new Error('Flight number must be 1 to 4 digits.');
        if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination)) {
            throw new Error('Origin and destination must be three-letter IATA airport codes, for example YUL and FRA.');
        }
        if (!/^\d{10}$/.test(tag)) throw new Error('Baggage tag number must be exactly 10 digits.');
        if (!passenger) throw new Error('Passenger name is required.');
        if (!/^[A-Z0-9]{4,8}$/.test(pnr)) throw new Error('PNR must be 4 to 8 letters or digits.');
        if (!isFinite(weight) || weight <= 0 || weight > 99) throw new Error('Weight must be between 1 and 99 kg.');
        var julian = julianDate(els.flightDate.value);
        if (!julian) throw new Error('Choose a valid flight date.');

        var payload = 'BSM1|TAG=' + tag +
            '|RT=' + origin + destination +
            '|FLT=' + carrier + flight + '/' + julian.padded +
            '|PNR=' + pnr +
            '|PAX=' + passenger +
            '|WT=' + weight + 'KG' +
            '|PC=' + pieces +
            '|CL=' + cabin;

        return {
            carrier: carrier,
            airlineNumeric: numeric,
            flightNumber: flight,
            flightDate: julian.iso,
            julianDate: julian.padded,
            origin: origin,
            destination: destination,
            tagNumber: tag,
            passenger: passenger,
            pnr: pnr,
            weight: weight,
            pieces: pieces,
            cabin: cabin,
            symbology: symbology,
            payload: payload
        };
    }

    function barcodeOptions(f) {
        if (f.symbology === 'pdf417') {
            return { symbology: 'pdf417', text: f.payload, scale: 3, columns: 8, ecLevel: 3, paddingwidth: 10, paddingheight: 12, backgroundcolor: 'FFFFFF' };
        }
        if (f.symbology === 'code128') {
            return { symbology: 'code128', text: f.payload, scale: 2.4, height: 30, includetext: false, paddingwidth: 14, paddingheight: 12, backgroundcolor: 'FFFFFF' };
        }
        if (f.symbology === 'qrcode') {
            return { symbology: 'qrcode', text: f.payload, scale: 6, ecLevel: 'M', paddingwidth: 4, paddingheight: 4, backgroundcolor: 'FFFFFF' };
        }
        return { symbology: 'datamatrix', text: f.payload, scale: 6, paddingwidth: 4, paddingheight: 4, backgroundcolor: 'FFFFFF' };
    }

    function fitRect(iw, ih, maxW, maxH) {
        var scale = Math.min(maxW / iw, maxH / ih);
        var w = Math.round(iw * scale);
        var h = Math.round(ih * scale);
        return { w: w, h: h, x: Math.round((maxW - w) / 2), y: Math.round((maxH - h) / 2) };
    }

    function drawTag(f, barcodeImg) {
        var canvas = els.tagCanvas;
        var ctx = canvas.getContext('2d');
        var W = canvas.width;
        var H = canvas.height;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);
        ctx.textBaseline = 'alphabetic';

        // Outer frame.
        ctx.strokeStyle = '#1f1f23';
        ctx.lineWidth = 4;
        ctx.strokeRect(24, 24, W - 48, H - 48);

        // Header band.
        ctx.fillStyle = '#1c3554';
        ctx.fillRect(24, 24, W - 48, 138);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 42px Arial, sans-serif';
        ctx.fillText('BAGGAGE TAG', 52, 98);
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillStyle = '#c9d8ea';
        ctx.fillText('SPECIMEN · NOT FOR CARRIAGE', 54, 136);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 64px Arial, sans-serif';
        ctx.fillText(f.carrier, W - 52, 112);
        ctx.font = '20px Arial, sans-serif';
        ctx.fillStyle = '#c9d8ea';
        ctx.fillText(f.carrier + f.flightNumber + ' · ' + f.airlineNumeric, W - 52, 140);
        ctx.textAlign = 'left';

        // Routing block.
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText('ORIGIN', 56, 232);
        ctx.fillText('DESTINATION', W - 360, 232);
        ctx.fillStyle = '#1f1f23';
        ctx.font = 'bold 150px Arial, sans-serif';
        ctx.fillText(f.origin, 48, 372);
        ctx.textAlign = 'right';
        ctx.fillText(f.destination, W - 48, 372);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#9a9aa4';
        ctx.font = 'bold 70px Arial, sans-serif';
        ctx.fillText('→', W / 2, 344);
        ctx.textAlign = 'left';

        // Flight details strip.
        ctx.fillStyle = '#f0f2f5';
        ctx.fillRect(48, 408, W - 96, 112);
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText('FLIGHT', 68, 442);
        ctx.fillText('DATE', 320, 442);
        ctx.fillText('CABIN', 610, 442);
        ctx.fillStyle = '#1f1f23';
        ctx.font = 'bold 36px Arial, sans-serif';
        ctx.fillText(f.carrier + f.flightNumber, 68, 490);
        ctx.fillText(f.julianDate + ' · ' + f.flightDate, 320, 490);
        ctx.fillText(f.cabin, 610, 490);

        // Barcode panel.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(48, 544, W - 96, 420);
        ctx.strokeStyle = '#d0d3d8';
        ctx.lineWidth = 2;
        ctx.strokeRect(48, 544, W - 96, 420);
        var area = fitRect(barcodeImg.naturalWidth || barcodeImg.width, barcodeImg.naturalHeight || barcodeImg.height, W - 140, 380);
        ctx.drawImage(barcodeImg, 48 + 46 + area.x, 544 + 20 + area.y, area.w, area.h);

        // Tag number and barcode label.
        ctx.textAlign = 'center';
        ctx.fillStyle = '#1f1f23';
        ctx.font = 'bold 58px "Courier New", Courier, monospace';
        var spaced = f.tagNumber.slice(0, 3) + ' ' + f.tagNumber.slice(3, 7) + ' ' + f.tagNumber.slice(7);
        ctx.fillText(spaced, W / 2, 1034);
        ctx.font = '20px Arial, sans-serif';
        ctx.fillStyle = '#606060';
        ctx.fillText('LICENSE PLATE / TAG NUMBER · ' + f.symbology.toUpperCase(), W / 2, 1070);

        // Passenger block.
        ctx.textAlign = 'left';
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText('PASSENGER', 56, 1122);
        ctx.fillText('PNR', 560, 1122);
        ctx.fillStyle = '#1f1f23';
        ctx.font = 'bold 34px Arial, sans-serif';
        ctx.fillText(f.passenger, 56, 1162);
        ctx.fillText(f.pnr, 560, 1162);
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText('WEIGHT', 56, 1210);
        ctx.fillText('PIECES', 300, 1210);
        ctx.fillText('ROUTING', 560, 1210);
        ctx.fillStyle = '#1f1f23';
        ctx.font = 'bold 30px Arial, sans-serif';
        ctx.fillText(f.weight + ' KG', 56, 1246);
        ctx.fillText(String(f.pieces), 300, 1246);
        ctx.fillText(f.origin + ' → ' + f.destination, 560, 1246);

        // Tear line.
        ctx.save();
        ctx.strokeStyle = '#9a9aa4';
        ctx.setLineDash([12, 10]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(40, 1282);
        ctx.lineTo(W - 40, 1282);
        ctx.stroke();
        ctx.restore();

        // Stub.
        ctx.fillStyle = '#606060';
        ctx.font = 'bold 18px Arial, sans-serif';
        ctx.fillText('TEAR-OFF STUB · SPECIMEN', 56, 1320);
        ctx.fillStyle = '#1f1f23';
        ctx.font = 'bold 72px Arial, sans-serif';
        ctx.fillText(f.origin, 56, 1400);
        ctx.fillText('→', 260, 1400);
        ctx.fillText(f.destination, 360, 1400);
        ctx.font = 'bold 26px Arial, sans-serif';
        ctx.fillText(f.carrier + f.flightNumber + ' · ' + f.julianDate, 56, 1444);
        ctx.font = 'bold 30px "Courier New", Courier, monospace';
        ctx.fillText(spaced, 56, 1488);

        // Small barcode on the stub.
        var small = fitRect(barcodeImg.naturalWidth || barcodeImg.width, barcodeImg.naturalHeight || barcodeImg.height, 760, 110);
        ctx.drawImage(barcodeImg, 70 + small.x, 1504 + small.y, small.w, small.h);
        ctx.textAlign = 'left';
    }

    function renderMeta(f, result) {
        els.bsmPayload.textContent = f.payload;
        els.routeBadge.textContent = f.origin + ' → ' + f.destination;
        els.payloadBadge.textContent = f.payload.length + ' chars';
        els.julianHint.textContent = 'Julian date ' + f.julianDate;

        var boxes = [
            ['Tag number', f.tagNumber],
            ['Routing', f.origin + ' → ' + f.destination],
            ['Flight', f.carrier + f.flightNumber + ' · ' + f.julianDate],
            ['Passenger', f.passenger],
            ['PNR', f.pnr],
            ['Weight / pieces', f.weight + ' kg · ' + f.pieces],
            ['Symbology', f.symbology.toUpperCase()],
            ['Barcode', result.width + ' × ' + result.height + ' px']
        ];
        els.metaGrid.innerHTML = boxes.map(function (entry) {
            return '<div class="meta-box"><div class="meta-label">' + T.escapeHtml(entry[0]) +
                '</div><div class="meta-value">' + T.escapeHtml(String(entry[1])) + '</div></div>';
        }).join('');
    }

    function render() {
        var token = ++renderToken;
        try {
            var f = readFields();
            var api = T.requireSymbolGen();
            var barcodePng = api.toPng(barcodeOptions(f));
            T.imageFromBytes(barcodePng).then(function (img) {
                if (token !== renderToken) return;
                drawTag(f, img);
                last = {
                    fields: f,
                    barcodePng: barcodePng,
                    symbology: f.symbology
                };
                renderMeta(f, { width: img.naturalWidth || img.width, height: img.naturalHeight || img.height });
                els.sizeBadge.textContent = els.tagCanvas.width + ' × ' + els.tagCanvas.height + ' px';
                T.setStatus(els.status, 'Rendered ' + f.origin + ' → ' + f.destination + ' baggage tag with a ' +
                    f.symbology.toUpperCase() + ' payload (' + f.payload.length + ' characters).', 'ok');
            }).catch(function (err) {
                if (token !== renderToken) return;
                T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            });
        } catch (err) {
            T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            analytics.error('render_failed', String(err));
        }
    }

    var debounced = T.debounce(render, 240);

    function randomize() {
        var airlines = [
            ['AC', '014'], ['LH', '220'], ['AF', '057'], ['BA', '125'], ['KL', '074'], ['UA', '016']
        ];
        var routes = [
            ['YUL', 'FRA'], ['JFK', 'LHR'], ['LAX', 'HND'], ['SFO', 'SIN'], ['YYZ', 'CDG'], ['ORD', 'DXB']
        ];
        var names = [
            'SPECIMEN/PASSENGER', 'DEMO/TRAVELLER', 'TEST/SAMPLE', 'MOCK/JOURNAL', 'SAMPLE/PAT'
        ];
        function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
        function digits(n) { var s = ''; for (var i = 0; i < n; i++) s += String(Math.floor(Math.random() * 10)); return s; }
        function alnum(n) {
            var set = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
            var s = '';
            for (var i = 0; i < n; i++) s += set.charAt(Math.floor(Math.random() * set.length));
            return s;
        }
        var airline = pick(airlines);
        var route = pick(routes);
        els.carrier.value = airline[0];
        els.airlineNumeric.value = airline[1];
        els.flightNumber.value = String(Math.floor(Math.random() * 900) + 100);
        els.flightDate.value = '2026-0' + (Math.floor(Math.random() * 9) + 1) + '-' + ('0' + (Math.floor(Math.random() * 27) + 1)).slice(-2);
        els.origin.value = route[0];
        els.destination.value = route[1];
        els.tagNumber.value = airline[1] + digits(7);
        els.passenger.value = pick(names);
        els.pnr.value = alnum(6);
        els.weight.value = pick(['15', '20', '23', '25', '30']);
        els.pieces.value = '1';
        render();
    }

    function reset() {
        FIELD_IDS.forEach(function (id) {
            document.getElementById(id).value = defaults[id];
        });
        render();
    }

    function bind() {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            var eventName = el.tagName === 'SELECT' || el.type === 'date' ? 'change' : 'input';
            el.addEventListener(eventName, debounced);
            if (el.type === 'date') el.addEventListener('input', function () {
                var j = julianDate(el.value);
                els.julianHint.textContent = j ? 'Julian date ' + j.padded : 'Invalid date';
            });
        });
        els.randomize.addEventListener('click', randomize);
        els.reset.addEventListener('click', reset);

        els.downloadPng.addEventListener('click', function () {
            if (!last) return;
            els.tagCanvas.toBlob(function (blob) {
                if (blob) T.downloadBlob(T.timestampName('baggage-tag', 'png'), blob);
            }, 'image/png');
        });
        els.downloadBarcode.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('baggage-tag-barcode', 'png'), last.barcodePng, 'image/png');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('baggage-tag', 'json'), JSON.stringify({
                fields: last.fields,
                payload: last.fields.payload,
                barcode: last.symbology,
                note: 'Synthetic BSM-style test payload; not an operational airline BSM message.'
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
