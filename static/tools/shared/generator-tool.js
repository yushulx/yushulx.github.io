/*
 * Shared helpers for the Codepool browser-side generator demos.
 * Exposes `window.SymbolGenTools`; every demo still works with plain
 * SymbolGen global API (no SDK, no license key).
 */
(function () {
    'use strict';

    function $(selector, root) {
        return (root || document).querySelector(selector);
    }

    function $all(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function debounce(fn, delay) {
        var timer = null;
        return function () {
            var args = arguments;
            var self = this;
            clearTimeout(timer);
            timer = setTimeout(function () { fn.apply(self, args); }, delay);
        };
    }

    function requireSymbolGen() {
        if (!window.SymbolGen) {
            throw new Error('The SymbolGen engine did not load. Check your connection and reload the page.');
        }
        return window.SymbolGen;
    }

    function toBlob(bytes, type) {
        return new Blob([bytes], { type: type || 'application/octet-stream' });
    }

    function downloadBlob(filename, blob) {
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }

    function downloadBytes(filename, bytes, type) {
        downloadBlob(filename, toBlob(bytes, type));
    }

    function downloadText(filename, text, type) {
        downloadBlob(filename, new Blob([text], { type: type || 'text/plain;charset=utf-8' }));
    }

    function bytesToBase64(bytes) {
        var binary = '';
        for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        return btoa(binary);
    }

    function bytesToHex(bytes) {
        return Array.prototype.map.call(bytes, function (b) {
            return ('0' + b.toString(16)).slice(-2);
        }).join('');
    }

    function hexToBytes(hex) {
        var clean = String(hex || '').replace(/\s+/g, '').toLowerCase();
        if (clean.length % 2) throw new Error('Hex input has an odd number of digits.');
        if (!/^[0-9a-f]*$/.test(clean)) throw new Error('Hex input contains non-hexadecimal characters.');
        var out = new Uint8Array(clean.length / 2);
        for (var i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16);
        return out;
    }

    function base64ToBytes(base64) {
        var binary = atob(String(base64 || ''));
        var out = new Uint8Array(binary.length);
        for (var i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
        return out;
    }

    function imageFromBytes(bytes) {
        return new Promise(function (resolve, reject) {
            var blob = toBlob(bytes, 'image/png');
            var url = URL.createObjectURL(blob);
            var img = new Image();
            img.onload = function () {
                URL.revokeObjectURL(url);
                resolve(img);
            };
            img.onerror = function () {
                URL.revokeObjectURL(url);
                reject(new Error('The rendered PNG could not be decoded.'));
            };
            img.src = url;
        });
    }

    function copyText(text, button) {
        var done = function () {
            if (!button) return;
            var old = button.textContent;
            button.textContent = 'Copied';
            setTimeout(function () { button.textContent = old; }, 1200);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
        } else {
            fallbackCopy(text, done);
        }
    }

    function fallbackCopy(text, done) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', 'readonly');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        area.remove();
        if (done) done();
    }

    function attachCopyButtons(root) {
        $all('.copy-btn', root || document).forEach(function (button) {
            if (button.dataset.copyBound) return;
            button.dataset.copyBound = '1';
            button.addEventListener('click', function () {
                var target = document.getElementById(button.dataset.copyTarget);
                if (target) copyText(target.textContent || '', button);
            });
        });
    }

    function initTabs(tabsRoot, onChange) {
        var buttons = $all('[role="tab"], .tab', tabsRoot);
        function select(button) {
            buttons.forEach(function (b) {
                var active = b === button;
                b.setAttribute('aria-selected', active ? 'true' : 'false');
                b.classList.toggle('is-active', active);
                var panelId = b.getAttribute('aria-controls');
                if (panelId) {
                    var panel = document.getElementById(panelId);
                    if (panel) panel.hidden = !active;
                }
            });
            if (onChange) onChange(button.dataset.value || button.getAttribute('data-value') || button.textContent.trim());
        }
        buttons.forEach(function (button, index) {
            button.addEventListener('click', function () { select(button); });
            if (index === 0 || button.getAttribute('aria-selected') === 'true') select(button);
        });
        return { select: select };
    }

    function initSegmented(root, onChange) {
        var buttons = $all('button', root);
        function select(button) {
            buttons.forEach(function (b) { b.classList.toggle('is-active', b === button); });
            if (onChange) onChange(button.dataset.value || button.textContent.trim());
        }
        buttons.forEach(function (button) {
            button.addEventListener('click', function () { select(button); });
        });
        var active = root.querySelector('button.is-active') || buttons[0];
        if (active) select(active);
        return { select: select, value: function () { var b = root.querySelector('button.is-active'); return b ? (b.dataset.value || b.textContent.trim()) : ''; } };
    }

    function setStatus(element, message, kind) {
        if (!element) return;
        element.textContent = message || '';
        element.classList.toggle('is-error', kind === 'error');
        element.classList.toggle('is-ok', kind === 'ok');
    }

    function formatBytes(n) {
        if (n < 1024) return n + ' B';
        if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
        return (n / (1024 * 1024)).toFixed(2) + ' MB';
    }

    function todayIso() {
        return new Date().toISOString().slice(0, 10);
    }

    function timestampName(prefix, ext) {
        var d = new Date();
        function p(v) { return (v < 10 ? '0' : '') + v; }
        return prefix + '-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()) + (ext ? '.' + ext : '');
    }

    /* Draw wrapped text onto a canvas; returns the y coordinate after the last line. */
    function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
        var words = String(text || '').split(/\s+/);
        var line = '';
        var yy = y;
        for (var i = 0; i < words.length; i++) {
            var test = line ? line + ' ' + words[i] : words[i];
            if (ctx.measureText(test).width > maxWidth && line) {
                ctx.fillText(line, x, yy);
                line = words[i];
                yy += lineHeight;
            } else {
                line = test;
            }
        }
        if (line) {
            ctx.fillText(line, x, yy);
            yy += lineHeight;
        }
        return yy;
    }

    window.SymbolGenTools = {
        $: $,
        $all: $all,
        escapeHtml: escapeHtml,
        debounce: debounce,
        requireSymbolGen: requireSymbolGen,
        toBlob: toBlob,
        downloadBlob: downloadBlob,
        downloadBytes: downloadBytes,
        downloadText: downloadText,
        bytesToBase64: bytesToBase64,
        bytesToHex: bytesToHex,
        hexToBytes: hexToBytes,
        base64ToBytes: base64ToBytes,
        imageFromBytes: imageFromBytes,
        copyText: copyText,
        attachCopyButtons: attachCopyButtons,
        initTabs: initTabs,
        initSegmented: initSegmented,
        setStatus: setStatus,
        formatBytes: formatBytes,
        todayIso: todayIso,
        timestampName: timestampName,
        drawWrappedText: drawWrappedText
    };
})();
