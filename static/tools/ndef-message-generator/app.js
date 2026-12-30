/*
 * NFC NDEF Message Generator — builds and parses NFC Forum NDEF messages via
 * SymbolGen's `ndef` payload profile and renders wire bytes + record truth.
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
        uri: 'URI record',
        text: 'Text record',
        mime: 'MIME record',
        smartposter: 'Smart Poster',
        aar: 'Android App Record',
        external: 'External record',
        multi: 'Multi-record message'
    };

    var els = {};
    var activeKind = 'uri';
    var encoding = 'base64';
    var last = null;

    function cacheElements() {
        [
            'kind-tabs', 'kind-badge', 'encoding-toggle', 'status', 'size-badge', 'wire-label',
            'payload-text', 'download-bin', 'download-txt', 'download-json', 'count-badge',
            'meta-grid', 'records-table', 'parsed-json'
        ].forEach(function (id) {
            els[id.replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); })] = document.getElementById(id);
        });
    }

    function activePanel() {
        return document.querySelector('.record-panel[data-kind="' + activeKind + '"]');
    }

    function buildFields() {
        var fields = { encoding: encoding };
        if (activeKind === 'multi') {
            var raw = document.getElementById('multi-records').value;
            var records;
            try {
                records = JSON.parse(raw);
            } catch (err) {
                throw new Error('Records JSON is not valid JSON: ' + err.message);
            }
            if (!Array.isArray(records) || !records.length) {
                throw new Error('Records JSON must be a non-empty array of record objects.');
            }
            fields.records = records;
            return fields;
        }
        fields.kind = activeKind;
        T.$all('[data-field]', activePanel()).forEach(function (input) {
            fields[input.dataset.field] = input.value;
        });
        return fields;
    }

    function recordValue(record) {
        if (record.uri) return record.uri;
        if (record.text) return record.text + (record.language ? ' (' + record.language + ')' : '');
        if (record.package) return record.package;
        if (record.mimeType) return record.mimeType + ' · ' + (record.data || '');
        if (record.domainType) return record.domainType + ' · ' + (record.data || '');
        if (record.data) return record.data;
        if (record.records) return record.records.length + ' nested records';
        return record.payloadLength != null ? record.payloadLength + ' bytes' : '';
    }

    function render() {
        try {
            var api = T.requireSymbolGen();
            var fields = buildFields();
            var payload = api.buildPayload('ndef', fields);
            var parsed = api.parsePayload('ndef', payload);
            var bytes = encoding === 'hex' ? T.hexToBytes(payload) : T.base64ToBytes(payload);
            if (parsed.errors && parsed.errors.length) {
                throw new Error('Decoding the built message failed: ' + parsed.errors.join('; '));
            }
            var records = parsed.records || [];
            last = { fields: fields, payload: payload, parsed: parsed, encoding: encoding, bytes: bytes };

            els.kindBadge.textContent = KIND_LABELS[activeKind];
            els.wireLabel.textContent = (encoding === 'hex' ? 'Hex' : 'Base64') + ' NDEF message';
            els.payloadText.textContent = payload;
            els.parsedJson.textContent = JSON.stringify(parsed, null, 2);
            els.sizeBadge.textContent = bytes.length + ' bytes';
            els.countBadge.textContent = records.length + (records.length === 1 ? ' record' : ' records');

            var tbody = els.recordsTable.querySelector('tbody');
            tbody.innerHTML = records.map(function (record, index) {
                return '<tr>' +
                    '<td>' + (index + 1) + '</td>' +
                    '<td>' + T.escapeHtml(record.kind || '—') + '</td>' +
                    '<td>' + T.escapeHtml(String(record.tnf)) + '</td>' +
                    '<td><code>' + T.escapeHtml(record.type || '') + '</code></td>' +
                    '<td>' + T.escapeHtml(recordValue(record)) + '</td>' +
                    '</tr>';
            }).join('');

            var boxes = [
                ['Records', records.length],
                ['Message size', bytes.length + ' bytes'],
                ['Encoding', encoding === 'hex' ? 'Hex' : 'Base64'],
                ['Largest record', Math.max.apply(null, records.map(function (r) { return r.payloadLength || 0; }).concat([0])) + ' bytes']
            ];
            els.metaGrid.innerHTML = boxes.map(function (entry) {
                return '<div class="meta-box"><div class="meta-label">' + T.escapeHtml(entry[0]) +
                    '</div><div class="meta-value">' + T.escapeHtml(String(entry[1])) + '</div></div>';
            }).join('');

            if (bytes.length > 4096) {
                T.setStatus(els.status, 'Built a ' + bytes.length + '-byte NDEF message; many NFC tags have less than 4 KB of user memory.', 'ok');
            } else {
                T.setStatus(els.status, 'Built and decoded ' + records.length + ' NDEF record(s) (' + bytes.length + ' bytes).', 'ok');
            }
        } catch (err) {
            T.setStatus(els.status, err && err.message ? err.message : String(err), 'error');
            analytics.error('render_failed', String(err));
        }
    }

    var debouncedRender = T.debounce(render, 220);

    function selectKind(kind) {
        activeKind = kind;
        T.$all('.record-panel').forEach(function (panel) {
            panel.hidden = panel.dataset.kind !== kind;
        });
        T.$all('.tab', els.kindTabs).forEach(function (tab) {
            var active = tab.dataset.value === kind;
            tab.setAttribute('aria-selected', active ? 'true' : 'false');
            tab.classList.toggle('is-active', active);
        });
        render();
    }

    function bind() {
        T.$all('.tab', els.kindTabs).forEach(function (tab) {
            tab.addEventListener('click', function () { selectKind(tab.dataset.value); });
        });
        T.$all('button', els.encodingToggle).forEach(function (button) {
            button.addEventListener('click', function () {
                encoding = button.dataset.value;
                T.$all('button', els.encodingToggle).forEach(function (b) {
                    b.classList.toggle('is-active', b === button);
                });
                render();
            });
        });
        T.$all('.record-panel').forEach(function (panel) {
            T.$all('[data-field]', panel).forEach(function (input) {
                input.addEventListener('input', debouncedRender);
            });
        });
        document.getElementById('multi-records').addEventListener('input', debouncedRender);

        els.downloadBin.addEventListener('click', function () {
            if (!last) return;
            T.downloadBytes(T.timestampName('ndef-message', 'bin'), last.bytes, 'application/octet-stream');
        });
        els.downloadTxt.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('ndef-message-' + last.encoding, 'txt'), last.payload, 'text/plain;charset=utf-8');
        });
        els.downloadJson.addEventListener('click', function () {
            if (!last) return;
            T.downloadText(T.timestampName('ndef-message', 'json'), JSON.stringify({
                fields: last.fields,
                encoding: last.encoding,
                payload: last.payload,
                size: last.bytes.length,
                parsed: last.parsed
            }, null, 2), 'application/json');
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        cacheElements();
        bind();
        T.attachCopyButtons();
        analytics.ready();
        render();
    });
})();
