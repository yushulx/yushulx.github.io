/* ---------------------------------------------------------------------------
   Free Online OCR — app logic.
   Images stay in browser memory; OCR runs in rust-ocr WebAssembly via
   onnxruntime-web. No server, upload, upload endpoint, or third-party image
   processing is involved.
   --------------------------------------------------------------------------- */
(function () {
    "use strict";

    var app = document.getElementById("ocr-app");
    if (!app) {
        return;
    }

    var $ = function (id) {
        return document.getElementById(id);
    };

    var ORT_URLS = [
        "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.min.js",
        "https://unpkg.com/onnxruntime-web@1.20.1/dist/ort.min.js"
    ];
    var MODEL_URL = "./model/rust_ocr_v3_compact.dsocr";
    var OCR_OPTIONS = { boxThresh: 0.5, includeWords: true, maxSide: 1280 };
    var MAX_WORKING_SIDE = 2800;
    var MAX_CAMERA_SIDE = 2400;

    var engine = null;
    var engineReady = false;

    var images = [];
    var activeId = null;
    var nextId = 1;
    var nameCounter = 0;

    var busy = false;
    var busyId = null;
    var toastTimer = null;
    var dropDepth = 0;

    var cameraStream = null;
    var cameraDevices = [];

    var stageLayout = null;

    var SOURCE_LABELS = {
        camera: "Camera",
        file: "File upload",
        paste: "Clipboard",
        drop: "Drag and drop"
    };

    function sourceLabel(source) {
        return SOURCE_LABELS[source] || "Image";
    }

    function activeImage() {
        for (var i = 0; i < images.length; i += 1) {
            if (images[i].id === activeId) {
                return images[i];
            }
        }
        return null;
    }

    /* ---------- Toast / status ---------- */

    function toast(message, type) {
        var el = $("ocr-toast");
        if (!el) {
            return;
        }
        el.textContent = message;
        el.classList.remove("is-error", "is-success");
        if (type === "error") {
            el.classList.add("is-error");
        } else if (type === "success") {
            el.classList.add("is-success");
        }
        el.classList.add("show");
        if (toastTimer) {
            window.clearTimeout(toastTimer);
        }
        toastTimer = window.setTimeout(function () {
            el.classList.remove("show");
        }, 3000);
    }

    function setInitStatus(text) {
        var el = $("ocr-init-status");
        if (el) {
            el.textContent = text;
        }
    }

    function showInitError(message) {
        var overlay = $("ocr-init");
        overlay.classList.remove("hidden");
        $("ocr-start").classList.add("hidden");
        $("ocr-workspace").classList.add("hidden");
        var title = overlay.querySelector(".ocr-init-title");
        if (title) {
            title.textContent = "Offline OCR engine could not load";
        }
        var spinner = overlay.querySelector(".ocr-spinner");
        if (spinner) {
            spinner.classList.add("hidden");
        }
        var status = $("ocr-init-status");
        status.classList.add("is-error");
        status.textContent = message;
        $("ocr-init-retry").classList.remove("hidden");
    }

    function setStartError(message) {
        var el = $("ocr-start-error");
        if (el) {
            el.textContent = message || "";
        }
    }

    /* ---------- Engine bootstrap ---------- */

    function loadScript(urls) {
        return new Promise(function (resolve, reject) {
            var index = 0;
            function attempt() {
                if (index >= urls.length) {
                    reject(new Error("Could not load the ONNX Runtime Web script."));
                    return;
                }
                var script = document.createElement("script");
                script.src = urls[index];
                script.async = true;
                script.onload = function () {
                    resolve();
                };
                script.onerror = function () {
                    script.remove();
                    index += 1;
                    attempt();
                };
                document.head.appendChild(script);
            }
            attempt();
        });
    }

    function fetchModel(url, onProgress) {
        return fetch(url).then(function (response) {
            if (!response.ok) {
                throw new Error("Could not download the OCR model (HTTP " + response.status + ").");
            }
            var total = Number(response.headers.get("content-length")) || 0;
            if (!response.body || !response.body.getReader || !total) {
                return response.arrayBuffer().then(function (buffer) {
                    return new Uint8Array(buffer);
                });
            }
            var reader = response.body.getReader();
            var chunks = [];
            var received = 0;
            var lastPct = -1;
            function pump() {
                return reader.read().then(function (step) {
                    if (step.done) {
                        var out = new Uint8Array(received);
                        var offset = 0;
                        for (var i = 0; i < chunks.length; i += 1) {
                            out.set(chunks[i], offset);
                            offset += chunks[i].length;
                        }
                        return out;
                    }
                    if (step.value) {
                        chunks.push(step.value);
                        received += step.value.length;
                        var pct = Math.min(99, Math.round((received / total) * 100));
                        if (pct !== lastPct) {
                            lastPct = pct;
                            onProgress(pct);
                        }
                    }
                    return pump();
                });
            }
            return pump();
        });
    }

    function initOcr() {
        setInitStatus("Loading ONNX Runtime Web…");
        loadScript(ORT_URLS)
            .then(function () {
                setInitStatus("Loading the OCR engine (WebAssembly)…");
                return import("./vendor/rust-ocr/ocr_engine.js");
            })
            .then(function (mod) {
                return mod.initLiteOcr();
            })
            .then(function (api) {
                setInitStatus("Loading the 12 MB OCR model…");
                return fetchModel(MODEL_URL, function (pct) {
                    setInitStatus("Loading the 12 MB OCR model… " + pct + "%");
                }).then(function (bytes) {
                    setInitStatus("Warming up the OCR engine…");
                    return api.createFromBundle(bytes, OCR_OPTIONS);
                });
            })
            .then(function (created) {
                engine = created;
                engineReady = true;
                $("ocr-init").classList.add("hidden");
                if (images.length) {
                    showWorkspace();
                    refreshAll();
                } else {
                    $("ocr-start").classList.remove("hidden");
                }
                var badge = $("ocr-app").querySelector(".ocr-app-badge");
                if (badge) {
                    badge.title = "Runs offline in your browser (" + created.backend + " backend)";
                }
            })
            .catch(function (err) {
                console.error("[ocr] engine init failed", err);
                var message = err && err.message ? err.message : String(err);
                showInitError(
                    "Could not load the offline OCR engine. " +
                    message +
                    " Check your connection (the app loads ONNX Runtime Web from jsDelivr) and reload the page."
                );
            });
    }

    /* ---------- Image model ---------- */

    function decodeBitmap(blob) {
        if (typeof createImageBitmap !== "function") {
            return Promise.reject(new Error("createImageBitmap is not supported"));
        }
        return createImageBitmap(blob, { imageOrientation: "from-image" }).catch(function () {
            return createImageBitmap(blob);
        });
    }

    function prepareImage(blob) {
        return decodeBitmap(blob).then(function (bitmap) {
            var longest = Math.max(bitmap.width, bitmap.height);
            if (longest <= MAX_WORKING_SIDE) {
                return { bitmap: bitmap, blob: blob, width: bitmap.width, height: bitmap.height };
            }
            var scale = MAX_WORKING_SIDE / longest;
            var width = Math.max(1, Math.round(bitmap.width * scale));
            var height = Math.max(1, Math.round(bitmap.height * scale));
            var canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            var ctx = canvas.getContext("2d");
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(bitmap, 0, 0, width, height);
            bitmap.close();
            return new Promise(function (resolve, reject) {
                canvas.toBlob(function (out) {
                    if (!out) {
                        reject(new Error("Could not prepare image"));
                        return;
                    }
                    decodeBitmap(out).then(function (scaled) {
                        resolve({ bitmap: scaled, blob: out, width: scaled.width, height: scaled.height });
                    }, reject);
                }, "image/jpeg", 0.94);
            });
        });
    }

    function isSupportedImage(file) {
        var type = (file && file.type ? file.type : "").toLowerCase();
        if (type.indexOf("image/") === 0) {
            return true;
        }
        return /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file && file.name ? file.name : "");
    }

    function blobName(blob, source) {
        if (blob && typeof blob.name === "string" && blob.name) {
            return blob.name;
        }
        nameCounter += 1;
        var type = (blob && blob.type ? blob.type : "").toLowerCase();
        var ext = "png";
        if (type.indexOf("jpeg") !== -1 || type.indexOf("jpg") !== -1) {
            ext = "jpg";
        } else if (type.indexOf("webp") !== -1) {
            ext = "webp";
        } else if (type.indexOf("gif") !== -1) {
            ext = "gif";
        } else if (type.indexOf("bmp") !== -1) {
            ext = "bmp";
        }
        var prefix = source === "camera" ? "camera-photo" : source === "paste" ? "pasted-image" : source === "drop" ? "dropped-image" : "image";
        return prefix + "-" + nameCounter + "." + ext;
    }

    function addBlobs(blobs, source) {
        if (!engineReady) {
            return Promise.resolve();
        }
        var list = Array.prototype.slice.call(blobs || []).filter(Boolean);
        if (!list.length) {
            return Promise.resolve();
        }
        var added = 0;
        var failed = 0;
        var chain = Promise.resolve();
        list.forEach(function (blob) {
            chain = chain.then(function () {
                return prepareImage(blob).then(function (prepared) {
                    var img = {
                        id: nextId,
                        name: blobName(blob, source),
                        source: source || "file",
                        blob: prepared.blob,
                        url: URL.createObjectURL(prepared.blob),
                        bitmap: prepared.bitmap,
                        width: prepared.width,
                        height: prepared.height,
                        result: null,
                        error: null,
                        wallMs: 0
                    };
                    nextId += 1;
                    images.push(img);
                    added += 1;
                }).catch(function (err) {
                    console.warn("[ocr] could not decode image", err);
                    failed += 1;
                });
            });
        });
        return chain.then(function () {
            if (added > 0) {
                activeId = images[images.length - 1].id;
                setStartError("");
                showWorkspace();
                refreshAll();
            }
            if (failed > 0) {
                if (added === 0) {
                    toast("Could not open that file. Use a JPG, PNG, WebP, GIF, or BMP image.", "error");
                } else {
                    toast(failed + " file" + (failed > 1 ? "s" : "") + " could not be opened.", "error");
                }
            }
        });
    }

    function handleFiles(fileList, source) {
        var files = Array.prototype.slice.call(fileList || []);
        if (!files.length) {
            return Promise.resolve();
        }
        var supported = files.filter(isSupportedImage);
        var skipped = files.length - supported.length;
        if (!supported.length) {
            toast("Only image files can be read. Try JPG, PNG, WebP, GIF, or BMP.", "error");
            return Promise.resolve();
        }
        return addBlobs(supported, source).then(function () {
            if (skipped > 0) {
                toast(skipped + " non-image file" + (skipped > 1 ? "s were" : " was") + " skipped.", "info");
            }
        });
    }

    function cleanupImage(img) {
        try {
            URL.revokeObjectURL(img.url);
        } catch (err) {
            /* ignore */
        }
        try {
            img.bitmap.close();
        } catch (err) {
            /* ignore */
        }
    }

    function removeImage(id) {
        if (busy && busyId === id) {
            toast("Wait for text extraction to finish before removing this image.", "info");
            return;
        }
        var index = -1;
        for (var i = 0; i < images.length; i += 1) {
            if (images[i].id === id) {
                index = i;
                break;
            }
        }
        if (index === -1) {
            return;
        }
        var removed = images.splice(index, 1)[0];
        if (activeId === id) {
            activeId = images.length ? images[Math.min(index, images.length - 1)].id : null;
        }
        cleanupImage(removed);
        if (!images.length) {
            resetWorkspace();
            return;
        }
        refreshAll();
    }

    function clearAll() {
        if (!images.length) {
            return;
        }
        if (busy) {
            toast("Wait for text extraction to finish before clearing.", "info");
            return;
        }
        var count = images.length;
        if (!window.confirm("Remove all " + count + " image" + (count === 1 ? "" : "s") + "?")) {
            return;
        }
        images.forEach(cleanupImage);
        images = [];
        activeId = null;
        resetWorkspace();
        toast("All images removed.", "info");
    }

    function showWorkspace() {
        $("ocr-start").classList.add("hidden");
        $("ocr-workspace").classList.remove("hidden");
    }

    function resetWorkspace() {
        closeCamera();
        $("ocr-workspace").classList.add("hidden");
        $("ocr-start").classList.remove("hidden");
        $("ocr-thumbs").innerHTML = "";
        $("ocr-thumbs").classList.add("is-empty");
        renderResult();
    }

    function refreshAll() {
        updateUi();
        renderThumbs();
        drawStage();
        updateStageState();
        renderResult();
    }

    function updateUi() {
        var count = images.length;
        $("ocr-count").textContent = count + " image" + (count === 1 ? "" : "s");
        $("ocr-clear-btn").disabled = count === 0 || busy;
    }

    /* ---------- Thumbnails ---------- */

    function selectImage(id) {
        if (activeId === id) {
            return;
        }
        activeId = id;
        renderThumbs();
        drawStage();
        updateStageState();
        renderResult();
    }

    function renderThumbs() {
        var bar = $("ocr-thumbs");
        bar.innerHTML = "";
        bar.classList.toggle("is-empty", images.length === 0);
        images.forEach(function (img) {
            var wrap = document.createElement("div");
            wrap.className = "ocr-thumb-wrap" + (img.id === activeId ? " is-active" : "");
            wrap.setAttribute("role", "listitem");

            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "ocr-thumb";
            btn.title = img.name;
            btn.setAttribute("aria-label", "Show " + img.name);
            btn.addEventListener("click", function () {
                selectImage(img.id);
            });

            var thumbImg = document.createElement("img");
            thumbImg.src = img.url;
            thumbImg.alt = "";
            thumbImg.draggable = false;
            btn.appendChild(thumbImg);
            wrap.appendChild(btn);

            if (img.result && (img.result.text || "").trim()) {
                var badge = document.createElement("span");
                badge.className = "ocr-thumb-badge";
                badge.textContent = "TXT";
                badge.title = "Text extracted";
                wrap.appendChild(badge);
            }

            var remove = document.createElement("button");
            remove.type = "button";
            remove.className = "ocr-thumb-remove";
            remove.title = "Remove image";
            remove.setAttribute("aria-label", "Remove " + img.name);
            remove.innerHTML = "&times;";
            remove.addEventListener("click", function (event) {
                event.stopPropagation();
                removeImage(img.id);
            });
            wrap.appendChild(remove);

            bar.appendChild(wrap);
        });
    }

    /* ---------- Stage rendering ---------- */

    function drawQuadPath(ctx, r, dx, dy, scale) {
        if (!r) {
            return;
        }
        ctx.beginPath();
        ctx.moveTo(dx + r.x1 * scale, dy + r.y1 * scale);
        ctx.lineTo(dx + r.x2 * scale, dy + r.y2 * scale);
        ctx.lineTo(dx + r.x3 * scale, dy + r.y3 * scale);
        ctx.lineTo(dx + r.x4 * scale, dy + r.y4 * scale);
        ctx.closePath();
    }

    function drawBoxes(ctx, data, dx, dy, scale) {
        var lines = Array.isArray(data.lines) ? data.lines : [];
        for (var i = 0; i < lines.length; i += 1) {
            var line = lines[i];
            drawQuadPath(ctx, line.bounding_rect, dx, dy, scale);
            if (line.bounding_rect) {
                ctx.fillStyle = "rgba(106, 196, 187, 0.12)";
                ctx.fill();
                ctx.strokeStyle = "rgba(106, 196, 187, 0.95)";
                ctx.lineWidth = 2;
                ctx.stroke();
            }
            var words = Array.isArray(line.words) ? line.words : [];
            for (var j = 0; j < words.length; j += 1) {
                var word = words[j];
                if (!word.bounding_rect) {
                    continue;
                }
                drawQuadPath(ctx, word.bounding_rect, dx, dy, scale);
                ctx.fillStyle = "rgba(254, 142, 20, 0.08)";
                ctx.fill();
                ctx.strokeStyle = "rgba(254, 142, 20, 0.88)";
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }
    }

    function drawStage() {
        var canvas = $("ocr-preview-canvas");
        var stage = $("ocr-stage");
        if (!canvas || !stage) {
            return;
        }
        var rect = stage.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) {
            return;
        }
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var cw = Math.round(rect.width * dpr);
        var ch = Math.round(rect.height * dpr);
        if (canvas.width !== cw || canvas.height !== ch) {
            canvas.width = cw;
            canvas.height = ch;
        }
        var ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, rect.width, rect.height);
        ctx.fillStyle = "#141519";
        ctx.fillRect(0, 0, rect.width, rect.height);

        var img = activeImage();
        if (!img) {
            stageLayout = null;
            return;
        }
        var pad = 16;
        var availW = Math.max(1, rect.width - pad * 2);
        var availH = Math.max(1, rect.height - pad * 2);
        var scale = Math.min(availW / img.width, availH / img.height);
        var dw = img.width * scale;
        var dh = img.height * scale;
        var dx = (rect.width - dw) / 2;
        var dy = (rect.height - dh) / 2;
        stageLayout = { dx: dx, dy: dy, dw: dw, dh: dh, scale: scale };

        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(dx, dy, dw, dh);
        ctx.restore();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(dx, dy, dw, dh);
        ctx.imageSmoothingEnabled = true;
        if ("imageSmoothingQuality" in ctx) {
            ctx.imageSmoothingQuality = "high";
        }
        ctx.drawImage(img.bitmap, dx, dy, dw, dh);

        if (img.result) {
            drawBoxes(ctx, img.result, dx, dy, scale);
        }
    }

    function updateStageState() {
        var img = activeImage();
        var busyHere = busy && img && busyId === img.id;
        $("ocr-stage-loading").classList.toggle("hidden", !busyHere);
        var hint = $("ocr-stage-hint");
        if (!img || busyHere || img.result) {
            hint.classList.add("hidden");
        } else {
            hint.classList.remove("hidden");
            hint.textContent = img.error ? "Click the image to try again" : "Click the image to extract text";
        }
        var canvas = $("ocr-preview-canvas");
        if (img) {
            canvas.setAttribute("aria-label", img.name + ". Click the image to extract text.");
        } else {
            canvas.setAttribute("aria-label", "No image selected.");
        }
    }

    /* ---------- OCR + result ---------- */

    function recognizeActive() {
        var img = activeImage();
        if (!img) {
            return;
        }
        if (!engineReady || !engine) {
            toast("The OCR engine is still loading. Please wait a moment.", "info");
            return;
        }
        if (busy) {
            toast("Still reading text from another image — one moment.", "info");
            return;
        }
        if (img.result) {
            return;
        }

        busy = true;
        busyId = img.id;
        img.error = null;
        updateUi();
        updateStageState();
        renderResult();

        var started = performance.now();
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        var ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, img.width, img.height);
        ctx.drawImage(img.bitmap, 0, 0);
        var rgba = ctx.getImageData(0, 0, img.width, img.height).data;

        engine
            .recognizeRgba(rgba, img.width, img.height, 0)
            .then(function (jsonStr) {
                var data = JSON.parse(jsonStr);
                img.result = data;
                img.wallMs = performance.now() - started;
            })
            .catch(function (err) {
                console.error("[ocr] recognize failed", err);
                img.error = err && err.message ? err.message : String(err);
            })
            .then(function () {
                busy = false;
                busyId = null;
                updateUi();
                renderThumbs();
                if (activeImage() && activeImage().id === img.id) {
                    updateStageState();
                    drawStage();
                    renderResult();
                } else {
                    updateStageState();
                }
            });
    }

    function addMetric(container, label, value) {
        var chip = document.createElement("span");
        chip.className = "ocr-metric";
        chip.appendChild(document.createTextNode(label));
        var b = document.createElement("b");
        b.textContent = value;
        chip.appendChild(b);
        container.appendChild(chip);
    }

    function renderResult() {
        var img = activeImage();
        var panels = ["ocr-result-empty", "ocr-result-loading", "ocr-result-error", "ocr-result-body"];
        function showOnly(id) {
            panels.forEach(function (panelId) {
                $(panelId).classList.toggle("hidden", panelId !== id);
            });
        }
        if (!img) {
            showOnly("ocr-result-empty");
            return;
        }
        if (busy && busyId === img.id) {
            showOnly("ocr-result-loading");
            return;
        }
        if (img.error) {
            $("ocr-error-text").textContent = img.error;
            $("ocr-retry-btn").disabled = false;
            showOnly("ocr-result-error");
            return;
        }
        if (!img.result) {
            showOnly("ocr-result-empty");
            return;
        }

        var data = img.result;
        var text = (data.text || "").trim();
        $("ocr-result-source").textContent =
            img.name + " · " + sourceLabel(img.source) + " · " + img.width + " × " + img.height;

        var metrics = $("ocr-metrics");
        metrics.innerHTML = "";
        var lines = Array.isArray(data.lines) ? data.lines : [];
        var chars = Array.from(text.replace(/\s+/g, "")).length;
        addMetric(metrics, "Lines", String(lines.length));
        addMetric(metrics, "Characters", String(chars));
        addMetric(metrics, "Detection", Math.round(Number(data.det_ms) || 0) + " ms");
        addMetric(metrics, "Recognition", Math.round(Number(data.rec_ms) || 0) + " ms");
        addMetric(metrics, "Skew", (Number(data.text_angle) || 0).toFixed(1) + "°");

        var pre = $("ocr-text");
        if (text) {
            pre.textContent = text;
            pre.classList.remove("is-empty");
        } else {
            pre.textContent = "No text was detected in this image. Try a sharper, upright photo with clear contrast.";
            pre.classList.add("is-empty");
        }
        $("ocr-copy-btn").disabled = !text;
        $("ocr-download-btn").disabled = !text;
        showOnly("ocr-result-body");
    }

    function copyActiveText() {
        var img = activeImage();
        var text = img && img.result ? (img.result.text || "").trim() : "";
        if (!text) {
            return;
        }
        function fallbackCopy() {
            var area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            var ok = false;
            try {
                ok = document.execCommand("copy");
            } catch (err) {
                ok = false;
            }
            area.remove();
            toast(ok ? "Extracted text copied." : "Copy failed. Select the text and copy it manually.", ok ? "success" : "error");
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
                toast("Extracted text copied.", "success");
            }, fallbackCopy);
        } else {
            fallbackCopy();
        }
    }

    function downloadActiveText() {
        var img = activeImage();
        var text = img && img.result ? (img.result.text || "").trim() : "";
        if (!text) {
            return;
        }
        var base = (img.name || "image").replace(/\.[^.]+$/, "") || "image";
        var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = base + "-ocr.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    /* ---------- Camera ---------- */

    function cameraErrorMessage(err) {
        var name = err && err.name ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
            return "Camera permission was blocked. Allow camera access in your browser settings and try again.";
        }
        if (name === "NotFoundError" || name === "DevicesNotFoundError") {
            return "No camera was found on this device.";
        }
        if (name === "NotReadableError" || name === "TrackStartError") {
            return "The camera is in use by another app. Close it and try again.";
        }
        if (name === "OverconstrainedError") {
            return "This camera does not support the requested resolution. Try another camera.";
        }
        return "Could not start the camera: " + (err && err.message ? err.message : String(err));
    }

    function stopCameraStream() {
        if (cameraStream) {
            try {
                cameraStream.getTracks().forEach(function (track) {
                    track.stop();
                });
            } catch (err) {
                /* ignore */
            }
            cameraStream = null;
        }
        var video = $("ocr-video");
        if (video) {
            video.srcObject = null;
        }
    }

    function closeCamera() {
        stopCameraStream();
        var overlay = $("ocr-camera");
        if (overlay) {
            overlay.classList.add("hidden");
        }
    }

    function refreshCameraSelect(activeDeviceId) {
        var select = $("ocr-camera-select");
        if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
            return Promise.resolve();
        }
        return navigator.mediaDevices.enumerateDevices().then(function (devices) {
            cameraDevices = devices.filter(function (device) {
                return device.kind === "videoinput";
            });
            select.innerHTML = "";
            if (!cameraDevices.length) {
                select.add(new Option("No camera found", ""));
                select.disabled = true;
                $("ocr-switch-camera").disabled = true;
                return;
            }
            select.disabled = false;
            cameraDevices.forEach(function (device, index) {
                select.add(new Option(device.label || "Camera " + (index + 1), device.deviceId));
            });
            if (activeDeviceId) {
                for (var i = 0; i < cameraDevices.length; i += 1) {
                    if (cameraDevices[i].deviceId === activeDeviceId) {
                        select.value = activeDeviceId;
                        break;
                    }
                }
            }
            $("ocr-switch-camera").disabled = cameraDevices.length < 2;
        }).catch(function () {
            $("ocr-switch-camera").disabled = true;
        });
    }

    function startCamera(deviceId) {
        stopCameraStream();
        var msg = $("ocr-camera-msg");
        msg.classList.remove("hidden");
        msg.textContent = "Starting camera…";
        $("ocr-shutter").disabled = true;
        $("ocr-switch-camera").disabled = true;

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            msg.textContent = "Camera access is not available in this browser or context. Use HTTPS or localhost, and allow camera permission.";
            return Promise.resolve();
        }

        var videoConstraints;
        if (deviceId) {
            videoConstraints = {
                deviceId: { exact: deviceId },
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            };
        } else {
            videoConstraints = {
                facingMode: { ideal: "environment" },
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            };
        }

        return navigator.mediaDevices.getUserMedia({ audio: false, video: videoConstraints })
            .then(function (stream) {
                if ($("ocr-camera").classList.contains("hidden")) {
                    stream.getTracks().forEach(function (track) {
                        track.stop();
                    });
                    return;
                }
                cameraStream = stream;
                var video = $("ocr-video");
                video.srcObject = stream;
                return video.play().catch(function () {
                    /* autoplay attributes handle it on most browsers */
                }).then(function () {
                    msg.classList.add("hidden");
                    $("ocr-shutter").disabled = false;
                    var activeDevice = "";
                    try {
                        activeDevice = stream.getVideoTracks()[0].getSettings().deviceId || deviceId || "";
                    } catch (err) {
                        activeDevice = deviceId || "";
                    }
                    return refreshCameraSelect(activeDevice);
                });
            })
            .catch(function (err) {
                console.warn("[ocr] camera", err);
                msg.classList.remove("hidden");
                msg.textContent = cameraErrorMessage(err);
                $("ocr-shutter").disabled = true;
                return refreshCameraSelect(deviceId || "");
            });
    }

    function openCamera() {
        if (!engineReady) {
            return;
        }
        $("ocr-camera").classList.remove("hidden");
        $("ocr-camera-select").innerHTML = "";
        setStartError("");
        startCamera("");
    }

    function cycleCamera() {
        var select = $("ocr-camera-select");
        if (!select.options || select.options.length < 2) {
            return;
        }
        var next = (select.selectedIndex + 1) % select.options.length;
        select.selectedIndex = next;
        startCamera(select.value);
    }

    function capturePhoto() {
        var video = $("ocr-video");
        if (!video.videoWidth || !video.videoHeight) {
            toast("The camera is not ready yet.", "info");
            return Promise.resolve();
        }
        var scale = Math.min(1, MAX_CAMERA_SIDE / Math.max(video.videoWidth, video.videoHeight));
        var width = Math.max(1, Math.round(video.videoWidth * scale));
        var height = Math.max(1, Math.round(video.videoHeight * scale));
        var canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(video, 0, 0, width, height);
        return new Promise(function (resolve) {
            canvas.toBlob(function (blob) {
                if (!blob) {
                    toast("Could not capture a photo. Please try again.", "error");
                    resolve();
                    return;
                }
                closeCamera();
                resolve(addBlobs([blob], "camera"));
            }, "image/jpeg", 0.92);
        });
    }

    /* ---------- Clipboard / files / drag & drop ---------- */

    function pasteFromClipboard() {
        if (!navigator.clipboard || typeof navigator.clipboard.read !== "function") {
            toast("Your browser blocked the clipboard button. Press Ctrl+V (or Cmd+V) to paste an image instead.", "info");
            return;
        }
        navigator.clipboard.read().then(function (items) {
            var promises = [];
            items.forEach(function (item) {
                var imageType = item.types.find(function (type) {
                    return type.indexOf("image/") === 0;
                });
                if (imageType) {
                    promises.push(item.getType(imageType));
                }
            });
            return Promise.all(promises);
        }).then(function (blobs) {
            if (!blobs.length) {
                toast("No image was found on the clipboard.", "info");
                return;
            }
            return addBlobs(blobs, "paste");
        }).catch(function (err) {
            console.warn("[ocr] clipboard", err);
            toast("Clipboard access was blocked. Press Ctrl+V (or Cmd+V) to paste an image instead.", "info");
        });
    }

    function bindEvents() {
        var fileInput = $("ocr-file-input");

        function pickFiles() {
            fileInput.click();
        }

        $("ocr-start-camera").addEventListener("click", openCamera);
        $("ocr-start-import").addEventListener("click", pickFiles);
        $("ocr-start-paste").addEventListener("click", pasteFromClipboard);
        $("ocr-add-btn").addEventListener("click", pickFiles);
        $("ocr-camera-btn").addEventListener("click", openCamera);
        $("ocr-paste-btn").addEventListener("click", pasteFromClipboard);
        $("ocr-clear-btn").addEventListener("click", clearAll);

        fileInput.addEventListener("change", function () {
            var files = Array.prototype.slice.call(fileInput.files || []);
            fileInput.value = "";
            handleFiles(files, "file");
        });

        $("ocr-stage").addEventListener("click", function (event) {
            var img = activeImage();
            if (!img) {
                return;
            }
            var rect = $("ocr-stage").getBoundingClientRect();
            var x = event.clientX - rect.left;
            var y = event.clientY - rect.top;
            var layout = stageLayout;
            if (!layout) {
                return;
            }
            if (x < layout.dx || x > layout.dx + layout.dw || y < layout.dy || y > layout.dy + layout.dh) {
                return;
            }
            recognizeActive();
        });

        $("ocr-copy-btn").addEventListener("click", copyActiveText);
        $("ocr-download-btn").addEventListener("click", downloadActiveText);
        $("ocr-retry-btn").addEventListener("click", function () {
            var img = activeImage();
            if (!img) {
                return;
            }
            img.error = null;
            recognizeActive();
        });

        $("ocr-init-retry").addEventListener("click", function () {
            window.location.reload();
        });

        $("ocr-camera-close").addEventListener("click", closeCamera);
        $("ocr-camera-retry").addEventListener("click", function () {
            startCamera($("ocr-camera-select").value || "");
        });
        $("ocr-switch-camera").addEventListener("click", cycleCamera);
        $("ocr-camera-select").addEventListener("change", function () {
            startCamera($("ocr-camera-select").value || "");
        });
        $("ocr-shutter").addEventListener("click", capturePhoto);
        $("ocr-video").addEventListener("loadeddata", function () {
            if (cameraStream) {
                $("ocr-camera-msg").classList.add("hidden");
            }
        });

        document.addEventListener("paste", function (event) {
            if (!engineReady) {
                return;
            }
            var items = event.clipboardData && event.clipboardData.items;
            if (!items) {
                return;
            }
            var blobs = [];
            for (var i = 0; i < items.length; i += 1) {
                var item = items[i];
                if (item.kind === "file" && (item.type || "").indexOf("image/") === 0) {
                    var file = item.getAsFile();
                    if (file) {
                        blobs.push(file);
                    }
                }
            }
            if (!blobs.length) {
                return;
            }
            event.preventDefault();
            addBlobs(blobs, "paste");
        });

        function hasFiles(event) {
            var types = event.dataTransfer && event.dataTransfer.types;
            if (!types) {
                return false;
            }
            for (var i = 0; i < types.length; i += 1) {
                if (types[i] === "Files") {
                    return true;
                }
            }
            return false;
        }

        app.addEventListener("dragenter", function (event) {
            if (!hasFiles(event)) {
                return;
            }
            event.preventDefault();
            dropDepth += 1;
            if (engineReady) {
                app.classList.add("is-dragging");
            }
        });
        app.addEventListener("dragover", function (event) {
            if (!hasFiles(event)) {
                return;
            }
            event.preventDefault();
            if (event.dataTransfer) {
                event.dataTransfer.dropEffect = "copy";
            }
        });
        app.addEventListener("dragleave", function (event) {
            if (!hasFiles(event)) {
                return;
            }
            event.preventDefault();
            dropDepth = Math.max(0, dropDepth - 1);
            if (dropDepth === 0) {
                app.classList.remove("is-dragging");
            }
        });
        app.addEventListener("drop", function (event) {
            if (!hasFiles(event)) {
                return;
            }
            event.preventDefault();
            event.stopPropagation();
            dropDepth = 0;
            app.classList.remove("is-dragging");
            if (!engineReady) {
                return;
            }
            handleFiles(event.dataTransfer ? event.dataTransfer.files : null, "drop");
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && !$("ocr-camera").classList.contains("hidden")) {
                closeCamera();
            }
        });

        window.addEventListener("resize", drawStage);
        if (typeof ResizeObserver !== "undefined") {
            var observer = new ResizeObserver(function () {
                drawStage();
            });
            observer.observe($("ocr-stage"));
        }
        window.addEventListener("beforeunload", stopCameraStream);
    }

    bindEvents();
    initOcr();
})();
