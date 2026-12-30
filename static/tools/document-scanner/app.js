/*
 * Free Online Document Scanner.
 *
 * Runs entirely in the browser: page detection, perspective correction and
 * enhancement use the bundled DocScanner WebAssembly/WebGPU engine under
 * vendor/doc-scanner/. Nothing is uploaded and there is no backend.
 */
const initOverlay = document.getElementById("init-overlay");
const initStatus = document.getElementById("init-status");
const scannerScreen = document.getElementById("scanner-screen");
const resultScreen = document.getElementById("result-screen");

const videoElement = document.getElementById("camera-video");
const overlayCanvas = document.getElementById("camera-overlay");
const overlayCtx = overlayCanvas.getContext("2d");

const settingsBtn = document.getElementById("settings-btn");
const switchCameraBtn = document.getElementById("switch-camera-btn");
const settingsOverlay = document.getElementById("settings-overlay");
const closeSettingsBtn = document.getElementById("close-settings-btn");
const saveSettingsBtn = document.getElementById("save-settings-btn");
const autoToggle = document.getElementById("auto-toggle");
const debugToggle = document.getElementById("debug-toggle");
const iouInput = document.getElementById("iou-threshold");
const areaInput = document.getElementById("area-threshold");
const stableInput = document.getElementById("stable-frame-count");
const iouValue = document.getElementById("iou-threshold-value");
const areaValue = document.getElementById("area-threshold-value");
const stableValue = document.getElementById("stable-frame-count-value");
const resolutionSelect = document.getElementById("resolution-select");
const resolutionHint = document.getElementById("resolution-hint");

const appRoot = document.getElementById("doc-scanner");
const startScreen = document.getElementById("start-screen");
const startCameraBtn = document.getElementById("start-camera-btn");
const startImportBtn = document.getElementById("start-import-btn");
const startError = document.getElementById("start-error");
const licenseScreen = document.getElementById("license-screen");
const licenseTitle = document.getElementById("dsc-license-title");
const licenseWhen = document.getElementById("dsc-license-when");
const licenseRetryBtn = document.getElementById("license-retry-btn");
const licenseStatusNote = document.getElementById("dsc-license-status");
const engineHud = document.getElementById("engine-hud");
const engineHudName = document.getElementById("engine-hud-name");
const engineHudMetrics = document.getElementById("engine-hud-metrics");
const engineHudAlt = document.getElementById("engine-hud-alt");

const autoIndicator = document.getElementById("auto-indicator");
const thumbnailBar = document.getElementById("thumbnail-bar");
const captureBtn = document.getElementById("capture-btn");
const galleryBtn = document.getElementById("gallery-btn");
const galleryInput = document.getElementById("gallery-input");
const nextBtn = document.getElementById("next-btn");

const continueBtn = document.getElementById("continue-btn");
const retakeBtn = document.getElementById("retake-btn");
const editBtn = document.getElementById("edit-btn");
const rotateBtn = document.getElementById("rotate-btn");
const sortBtn = document.getElementById("sort-btn");
const saveBtn = document.getElementById("save-btn");
const saveMenu = document.getElementById("save-menu");
const savePdfBtn = document.getElementById("save-pdf-btn");
const saveImagesBtn = document.getElementById("save-images-btn");
const saveLongImageBtn = document.getElementById("save-long-image-btn");

const pageIndicator = document.getElementById("page-indicator");
const resultCanvas = document.getElementById("result-canvas");
const resultCtx = resultCanvas.getContext("2d");
const prevPageBtn = document.getElementById("prev-page-btn");
const nextPageBtn = document.getElementById("next-page-btn");

const filterColorBtn = document.getElementById("filter-color");
const filterGrayBtn = document.getElementById("filter-grayscale");
const filterBinaryBtn = document.getElementById("filter-binary");
const toast = document.getElementById("toast");

const sortOverlay = document.getElementById("sort-overlay");
const sortList = document.getElementById("sort-list");
const sortDoneBtn = document.getElementById("sort-done-btn");
const editScreen = document.getElementById("edit-screen");
const editCanvasEl = document.getElementById("edit-canvas");
const editCtx2 = editCanvasEl.getContext("2d");
const editCancelBtn = document.getElementById("edit-cancel-btn");
const editApplyBtn = document.getElementById("edit-apply-btn");

let mediaStream = null;
let videoInputs = [];
let currentCameraIndex = 0;
let currentDeviceId = null;
let currentFacingMode = "environment";
let switchingCamera = false;
let overlayResizeBound = false;
let isScanning = false;
let isCaptureInProgress = false;
let scanLoopId = null;
let isProcessingFrame = false;
let captureTimeoutId = null;
let coolDown = false;
let manualCapturePending = false;

let pages = [];
let currentPageIndex = 0;
let retakeIndex = -1;

let latestDetectedQuad = null;
let lastQuad = null;
let stableCounter = 0;
let editState = null;

/* 7-day offline licence for the bundled DocScanner engine (Ed25519 token).
 * Renewed 2026-12-30; expires 2027-01-07 (renewed weekly). When it expires the
 * engine locks and the UI switches to the #license-screen state, which asks
 * visitors to contact lingxiao1002@gmail.com for renewal. To renew: issue a
 * new 7-day token with tools/license_gen.py in the document-scanner repo,
 * paste it here, and bump the app.js ?v= query in layouts/tools/single.html
 * so browsers fetch the updated file. */
const DOCSCANNER_LICENSE =
    "eyJleHAiOjE3OTkzNjYzOTksImZlYXR1cmVzIjpbXSwiaWF0IjoxNzk4NjIyMTc1LCJsaWNlbnNlZSI6Inl1c2h1bHgubWUgZG9jdW1lbnQgc2Nhbm5lciAodW50aWwgMjAyNy0wMS0wNykiLCJ2IjoxfQ.6QLTLWD7TL3fmUqFtCWVqg-CTAVO3KHzdq7eni79xPEvkIwdEoVpWusFN5i5x5dvH3egnY60n-JQpsS5ZWYWBw";

/* Scanner state. The engine instance keeps temporal filter state, so it is
 * created once and reused across camera frames; one-off stills reset it. */
let docScannerLicensed = false;
let licenseFailure = null;
let docScannerModule = null;
let docScanner = null;
let docScannerReady = false;
let docScannerBackend = "WASM";
let webGpuDetector = null;
let docScannerWorker = null;
let workerReqId = 0;
const workerPending = new Map();
let webGpuCanvas = null;
let webGpuCtx = null;
let wasmFrameCanvas = null;
let wasmFrameCtx = null;
let liveSmoothQuad = null;
let latestDetectedQuadAt = 0;

const DOCSCANNER_MAX_SIDE = 480;
const DOCSCANNER_INPUT_SIZE = 384;
const DOCSCANNER_MIN_CONFIDENCE = 0.5;

/* Live performance read-out for the debug overlay. detectMs and intervalMs are
 * exponential moving averages; the interval is the completed-frame period,
 * which is what the FPS figure derives from. */
const detectionPerf = {
    detectMs: 0,
    intervalMs: 0,
    confidence: NaN,
    lastDoneTs: 0,
    source: null,
};

const quadStabilizer = {
    enabled: true,
    iouThreshold: 0.85,
    areaDeltaThreshold: 0.15,
    stableFrameCount: 3,
};

const STITCH_SAMPLE_WIDTH = 96;
const STITCH_SAMPLE_MAX_HEIGHT = 2200;
const STITCH_MIN_OVERLAP_RATIO = 0.10;
const STITCH_MAX_OVERLAP_RATIO = 0.55;
const STITCH_MIN_OVERLAP_ROWS = 28;
const STITCH_PATCH_ROWS = 72;
const STITCH_PATCH_GAP_ROWS = 18;
const STITCH_MAX_PATCHES = 3;
const STITCH_MATCH_SCORE_THRESHOLD = 26;
const STITCH_MATCH_GAP_THRESHOLD = 1.2;
const STITCH_MAX_CANVAS_EDGE = 32767;
const STITCH_MAX_CANVAS_AREA = 268435456;

const OPENCV_SRC = "https://docs.opencv.org/4.10.0/opencv.js";
const STITCH_CV_WORK_WIDTH = 460;
const STITCH_CV_MIN_CONFIDENCE = 0.42;
const STITCH_CV_BAND_FRACTIONS = [0.02, 0.05, 0.09, 0.14, 0.20];
let openCvPromise = null;

function ensureOpenCv() {
    if (window.cv && window.cv.Mat) {
        return Promise.resolve(window.cv);
    }
    if (openCvPromise) {
        return openCvPromise;
    }

    openCvPromise = new Promise((resolve, reject) => {
        let settled = false;
        const timeoutId = setTimeout(() => {
            if (!settled) {
                settled = true;
                openCvPromise = null;
                reject(new Error("OpenCV.js load timed out."));
            }
        }, 8000);

        const fail = (error) => {
            if (settled) return;
            settled = true;
            openCvPromise = null;
            clearTimeout(timeoutId);
            reject(error);
        };

        const finalize = (candidate = window.cv) => {
            if (settled) return true;
            const cvModule = candidate && candidate.Mat ? candidate : window.cv;
            if (!cvModule || !cvModule.Mat) return false;
            settled = true;
            clearTimeout(timeoutId);
            resolve(cvModule);
            return true;
        };

        const onModuleReady = () => {
            try {
                const candidate = window.cv;
                if (finalize(candidate)) return;

                if (candidate && typeof candidate.then === "function") {
                    candidate
                        .then((real) => {
                            if (!finalize(real)) {
                                fail(new Error("OpenCV.js initialized without cv.Mat."));
                            }
                        })
                        .catch(fail);
                } else if (candidate) {
                    const previousReady = candidate.onRuntimeInitialized;
                    candidate.onRuntimeInitialized = () => {
                        if (typeof previousReady === "function") {
                            previousReady.call(candidate);
                        }
                        finalize(candidate);
                    };
                }
            } catch (error) {
                fail(error);
            }
        };

        const existing = document.getElementById("opencv-js");
        if (existing) {
            if (window.cv) {
                onModuleReady();
            } else {
                existing.addEventListener("load", onModuleReady, { once: true });
            }
            return;
        }

        const script = document.createElement("script");
        script.id = "opencv-js";
        script.src = OPENCV_SRC;
        script.async = true;
        script.onload = onModuleReady;
        script.onerror = () => {
            fail(new Error("Failed to load OpenCV.js."));
        };
        document.head.appendChild(script);
    });

    return openCvPromise;
}

function updateInitStatus(message) {
    initStatus.textContent = message;
}

function showToast(message, duration = 2000) {
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), duration);
}

function setFilterButtons(mode) {
    filterColorBtn.classList.toggle("active", mode === "color");
    filterGrayBtn.classList.toggle("active", mode === "grayscale");
    filterBinaryBtn.classList.toggle("active", mode === "binary");
}

function updateNextButtonState() {
    const hasPages = pages.length > 0;
    nextBtn.classList.toggle("disabled", !hasPages);
}

function resizeOverlay() {
    const rect = videoElement.getBoundingClientRect();
    overlayCanvas.width = rect.width;
    overlayCanvas.height = rect.height;
}

function clearOverlay() {
    overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
}

function showAutoCaptureIndicator() {
    autoIndicator.classList.remove("hidden");
    setTimeout(() => autoIndicator.classList.add("hidden"), 1500);
}

function pointsToBoundingBox(points) {
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys);
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

function computeIoU(a, b) {
    const x1 = Math.max(a.x, b.x);
    const y1 = Math.max(a.y, b.y);
    const x2 = Math.min(a.x + a.w, b.x + b.w);
    const y2 = Math.min(a.y + a.h, b.y + b.h);
    const interW = Math.max(0, x2 - x1);
    const interH = Math.max(0, y2 - y1);
    const inter = interW * interH;
    const union = a.w * a.h + b.w * b.h - inter;
    if (union <= 0) return 0;
    return inter / union;
}

function polygonArea(points) {
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
        const next = (i + 1) % points.length;
        sum += points[i].x * points[next].y - points[next].x * points[i].y;
    }
    return Math.abs(sum) * 0.5;
}

function isQuadStable(current, previous) {
    if (!current || !previous || current.length !== 4 || previous.length !== 4) return false;
    const boxA = pointsToBoundingBox(current);
    const boxB = pointsToBoundingBox(previous);
    const iou = computeIoU(boxA, boxB);

    const areaA = polygonArea(current);
    const areaB = polygonArea(previous);
    const areaDelta = areaB === 0 ? 1 : Math.abs(areaA - areaB) / areaB;

    return iou >= quadStabilizer.iouThreshold && areaDelta <= quadStabilizer.areaDeltaThreshold;
}

function resetDocScannerState() {
    liveSmoothQuad = null;
    if (docScanner) docScanner.reset();
    if (docScannerWorker) docScannerWorker.postMessage({ type: "reset" });
}

function resetStabilizer() {
    stableCounter = 0;
    lastQuad = null;
    latestDetectedQuad = null;
    latestDetectedQuadAt = 0;
}

/** Normalize quad corner ordering to canonical [TL, TR, BR, BL] clockwise in
 *  y-down image space, matching DocScanner's normalised corner order. */
function canonicalizeQuad(points, width, height) {
    if (!Array.isArray(points) || points.length !== 4) return null;
    const maxX = Math.max(1, width - 1);
    const maxY = Math.max(1, height - 1);
    const pts = [];
    for (const p of points) {
        if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return null;
        pts.push({
            x: Math.max(0, Math.min(maxX, p.x)),
            y: Math.max(0, Math.min(maxY, p.y)),
        });
    }
    const cx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) * 0.25;
    const cy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) * 0.25;
    pts.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));

    let best = 0;
    let bestKey = Infinity;
    for (let i = 0; i < 4; i += 1) {
        const key = (pts[i].x - cx) + (pts[i].y - cy) * 1.02;
        if (key < bestKey) {
            bestKey = key;
            best = i;
        }
    }
    const ordered = [
        pts[best],
        pts[(best + 1) % 4],
        pts[(best + 2) % 4],
        pts[(best + 3) % 4],
    ];
    let area2 = 0;
    for (let i = 0; i < 4; i += 1) {
        const a = ordered[i];
        const b = ordered[(i + 1) % 4];
        area2 += a.x * b.y - b.x * a.y;
    }
    if (area2 < 0) {
        return [ordered[0], ordered[3], ordered[2], ordered[1]];
    }
    return ordered;
}

function drawOverlay(points) {
    if (!points || points.length !== 4) return;
    resizeOverlay();
    clearOverlay();

    const videoWidth = videoElement.videoWidth;
    const videoHeight = videoElement.videoHeight;
    const displayWidth = overlayCanvas.width;
    const displayHeight = overlayCanvas.height;
    const videoAspect = videoWidth / videoHeight;
    const displayAspect = displayWidth / displayHeight;

    let scale;
    let offsetX = 0;
    let offsetY = 0;

    if (displayAspect > videoAspect) {
        scale = displayWidth / videoWidth;
        offsetY = (displayHeight - videoHeight * scale) / 2;
    } else {
        scale = displayHeight / videoHeight;
        offsetX = (displayWidth - videoWidth * scale) / 2;
    }

    const transformed = points.map((p) => ({
        x: p.x * scale + offsetX,
        y: p.y * scale + offsetY,
    }));

    overlayCtx.beginPath();
    overlayCtx.moveTo(transformed[0].x, transformed[0].y);
    for (let i = 1; i < transformed.length; i++) {
        overlayCtx.lineTo(transformed[i].x, transformed[i].y);
    }
    overlayCtx.closePath();
    overlayCtx.fillStyle = "rgba(106, 196, 187, 0.2)";
    overlayCtx.fill();
    overlayCtx.strokeStyle = "#6ac4bb";
    overlayCtx.lineWidth = 3;
    overlayCtx.stroke();
}

function ensurePageImage(page) {
    if (!page.renderedCanvas) {
        page.renderedCanvas = document.createElement("canvas");
        page.renderedCanvas.width = page.baseCanvas.width;
        page.renderedCanvas.height = page.baseCanvas.height;
        const ctx = page.renderedCanvas.getContext("2d");
        ctx.drawImage(page.baseCanvas, 0, 0);
    }
}

function buildFilteredCanvas(page) {
    ensurePageImage(page);
    const src = page.baseCanvas;
    const out = document.createElement("canvas");
    out.width = src.width;
    out.height = src.height;
    const ctx = out.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);

    if (page.filter === "color") {
        return out;
    }

    const image = ctx.getImageData(0, 0, out.width, out.height);
    const data = image.data;
    for (let i = 0; i < data.length; i += 4) {
        const gray = Math.round(data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
        if (page.filter === "grayscale") {
            data[i] = gray;
            data[i + 1] = gray;
            data[i + 2] = gray;
        } else {
            const binary = gray > 140 ? 255 : 0;
            data[i] = binary;
            data[i + 1] = binary;
            data[i + 2] = binary;
        }
    }
    ctx.putImageData(image, 0, 0);
    return out;
}

function rotateCanvas90(canvas) {
    const out = document.createElement("canvas");
    out.width = canvas.height;
    out.height = canvas.width;
    const ctx = out.getContext("2d");
    ctx.translate(out.width / 2, out.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
    return out;
}

function updateThumbnailBar() {
    thumbnailBar.innerHTML = "";
    if (retakeIndex >= 0 || pages.length === 0) {
        thumbnailBar.classList.add("hidden");
        return;
    }

    thumbnailBar.classList.remove("hidden");
    pages.forEach((page, index) => {
        const wrapper = document.createElement("div");
        wrapper.className = "dsc-thumbnail-item";
        wrapper.setAttribute("role", "button");
        wrapper.tabIndex = 0;
        wrapper.setAttribute("aria-label", `Open page ${index + 1}`);
        const openThumbnail = () => {
            currentPageIndex = index;
            showResultPage();
        };
        wrapper.addEventListener("click", openThumbnail);
        wrapper.addEventListener("keydown", (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            openThumbnail();
        });

        const thumb = buildFilteredCanvas(page);
        const img = document.createElement("img");
        img.src = thumb.toDataURL("image/png");
        img.alt = `Page ${index + 1}`;

        const remove = document.createElement("button");
        remove.className = "dsc-thumbnail-remove";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "Remove page");
        remove.addEventListener("click", (event) => {
            event.stopPropagation();
            pages.splice(index, 1);
            if (currentPageIndex >= pages.length) currentPageIndex = Math.max(0, pages.length - 1);
            updateThumbnailBar();
            updateNextButtonState();
        });

        wrapper.appendChild(img);
        wrapper.appendChild(remove);
        thumbnailBar.appendChild(wrapper);
    });
}

function copyCanvas(c) {
    const out = document.createElement("canvas");
    out.width = c.width;
    out.height = c.height;
    out.getContext("2d").drawImage(c, 0, 0);
    return out;
}

function createDefaultQuadPoints(canvas) {
    const maxInsetX = Math.max(1, Math.floor((canvas.width - 2) / 2));
    const maxInsetY = Math.max(1, Math.floor((canvas.height - 2) / 2));
    const insetX = Math.min(maxInsetX, Math.max(1, Math.min(96, Math.round(canvas.width * 0.08))));
    const insetY = Math.min(maxInsetY, Math.max(1, Math.min(96, Math.round(canvas.height * 0.08))));
    const right = canvas.width - insetX - 1;
    const bottom = canvas.height - insetY - 1;

    return [
        { x: insetX, y: insetY },
        { x: right, y: insetY },
        { x: right, y: bottom },
        { x: insetX, y: bottom },
    ];
}

function getMedian(values) {
    if (!values.length) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 0) {
        return (sorted[mid - 1] + sorted[mid]) / 2;
    }
    return sorted[mid];
}

function resizeCanvasToWidth(canvas, targetWidth) {
    if (canvas.width === targetWidth) {
        return copyCanvas(canvas);
    }

    const out = document.createElement("canvas");
    out.width = targetWidth;
    out.height = Math.max(1, Math.round((canvas.height / canvas.width) * targetWidth));
    const ctx = out.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(canvas, 0, 0, out.width, out.height);
    return out;
}

function smoothSeries(values, radius = 2) {
    const out = new Float32Array(values.length);
    for (let i = 0; i < values.length; i += 1) {
        let sum = 0;
        let count = 0;
        const start = Math.max(0, i - radius);
        const end = Math.min(values.length - 1, i + radius);
        for (let j = start; j <= end; j += 1) {
            sum += values[j];
            count += 1;
        }
        out[i] = count ? sum / count : 0;
    }
    return out;
}

function getMaxValue(values) {
    let maxValue = 0;
    for (let i = 0; i < values.length; i += 1) {
        maxValue = Math.max(maxValue, values[i]);
    }
    return maxValue;
}

function buildStitchSample(canvas) {
    const sample = document.createElement("canvas");
    sample.width = STITCH_SAMPLE_WIDTH;
    sample.height = Math.max(
        STITCH_MIN_OVERLAP_ROWS,
        Math.min(STITCH_SAMPLE_MAX_HEIGHT, Math.round((canvas.height / canvas.width) * STITCH_SAMPLE_WIDTH)),
    );

    const ctx = sample.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(canvas, 0, 0, sample.width, sample.height);

    const { data } = ctx.getImageData(0, 0, sample.width, sample.height);
    const compareStartX = Math.floor(sample.width * 0.18);
    const compareEndX = Math.ceil(sample.width * 0.82);
    const compareWidth = Math.max(1, compareEndX - compareStartX);
    const gray = new Uint8ClampedArray(sample.width * sample.height);
    const edge = new Uint8ClampedArray(sample.width * sample.height);
    const rowEdge = new Float32Array(sample.height);
    const rowInk = new Float32Array(sample.height);

    for (let i = 0, px = 0; i < data.length; i += 4, px += 1) {
        gray[px] = Math.round(data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
    }

    for (let y = 0; y < sample.height; y += 1) {
        for (let x = 0; x < sample.width; x += 1) {
            const idx = y * sample.width + x;
            const left = x > 0 ? gray[idx - 1] : gray[idx];
            const up = y > 0 ? gray[idx - sample.width] : gray[idx];
            edge[idx] = Math.min(255, Math.abs(gray[idx] - left) + Math.abs(gray[idx] - up));
            if (x >= compareStartX && x < compareEndX) {
                rowEdge[y] += edge[idx];
                if (gray[idx] < 232) {
                    rowInk[y] += 1;
                }
            }
        }
    }

    const signal = new Float32Array(sample.height);
    for (let y = 0; y < sample.height; y += 1) {
        rowEdge[y] /= compareWidth;
        rowInk[y] /= compareWidth;
        signal[y] = rowEdge[y] * 0.75 + rowInk[y] * 140;
    }

    return {
        width: sample.width,
        height: sample.height,
        gray,
        edge,
        compareStartX,
        compareEndX,
        compareWidth,
        signal: smoothSeries(signal, 2),
    };
}

function buildPatchPlan(sample, maxOverlap) {
    const patchRows = Math.max(STITCH_MIN_OVERLAP_ROWS, Math.min(STITCH_PATCH_ROWS, maxOverlap));
    const maxSignal = getMaxValue(sample.signal);
    const threshold = Math.max(10, maxSignal * 0.18);
    const maxStart = Math.max(0, maxOverlap - patchRows);
    const offsets = [];

    let searchRow = 0;
    while (offsets.length < STITCH_MAX_PATCHES && searchRow <= maxStart) {
        let found = -1;
        for (let row = searchRow; row <= maxStart; row += 1) {
            if (sample.signal[row] >= threshold) {
                found = Math.max(0, row - 4);
                break;
            }
        }

        if (found < 0) {
            break;
        }

        const clampedFound = Math.min(found, maxStart);
        if (!offsets.length || clampedFound - offsets[offsets.length - 1] >= Math.max(12, Math.floor(patchRows * 0.6))) {
            offsets.push(clampedFound);
        }
        searchRow = clampedFound + patchRows + STITCH_PATCH_GAP_ROWS;
    }

    if (!offsets.length) {
        offsets.push(0);
    }

    return { offsets, patchRows, threshold };
}

function scorePatchMatch(previousSample, currentSample, overlapRows, patchStart, patchRows, signalThreshold) {
    const previousStart = previousSample.height - overlapRows + patchStart;
    const currentStart = patchStart;

    let grayDiff = 0;
    let edgeDiff = 0;
    let signalDiff = 0;
    let signalWeight = 0;

    for (let row = 0; row < patchRows; row += 1) {
        const previousRow = previousStart + row;
        const currentRow = currentStart + row;
        const previousOffset = previousRow * previousSample.width;
        const currentOffset = currentRow * currentSample.width;

        signalDiff += Math.abs(previousSample.signal[previousRow] - currentSample.signal[currentRow]);
        signalWeight += currentSample.signal[currentRow];

        for (let x = previousSample.compareStartX; x < previousSample.compareEndX; x += 1) {
            const previousIdx = previousOffset + x;
            const currentIdx = currentOffset + x;
            grayDiff += Math.abs(previousSample.gray[previousIdx] - currentSample.gray[currentIdx]);
            edgeDiff += Math.abs(previousSample.edge[previousIdx] - currentSample.edge[currentIdx]);
        }
    }

    const samples = patchRows * previousSample.compareWidth;
    const meanGrayDiff = grayDiff / samples;
    const meanEdgeDiff = edgeDiff / samples;
    const meanSignalDiff = signalDiff / patchRows;
    const meanSignalWeight = signalWeight / patchRows;
    const blankPenalty = meanSignalWeight < signalThreshold ? (signalThreshold - meanSignalWeight) * 1.6 : 0;

    return {
        score: meanGrayDiff * 0.35 + meanEdgeDiff * 0.55 + meanSignalDiff * 0.25 + blankPenalty,
        weight: Math.max(1, meanSignalWeight),
    };
}

function scoreOverlapCandidate(previousSample, currentSample, overlapRows, patchPlan) {
    let weightedScore = 0;
    let totalWeight = 0;
    let usedPatches = 0;

    for (const patchStart of patchPlan.offsets) {
        if (patchStart + patchPlan.patchRows > overlapRows) {
            continue;
        }
        const match = scorePatchMatch(
            previousSample,
            currentSample,
            overlapRows,
            patchStart,
            patchPlan.patchRows,
            patchPlan.threshold,
        );
        weightedScore += match.score * match.weight;
        totalWeight += match.weight;
        usedPatches += 1;
    }

    if (!usedPatches || !totalWeight) {
        return null;
    }

    const seamRows = Math.min(patchPlan.patchRows, overlapRows);
    let seamSignalDiff = 0;
    for (let row = 0; row < seamRows; row += 1) {
        const previousRow = previousSample.height - seamRows + row;
        const currentRow = overlapRows - seamRows + row;
        seamSignalDiff += Math.abs(previousSample.signal[previousRow] - currentSample.signal[currentRow]);
    }

    const coverage = usedPatches / patchPlan.offsets.length;
    return {
        score: weightedScore / totalWeight + (seamSignalDiff / seamRows) * 0.12 - coverage * 1.4,
        usedPatches,
        coverage,
    };
}

function estimateVerticalOverlapHeuristic(previousCanvas, currentCanvas) {
    const previousSample = buildStitchSample(previousCanvas);
    const currentSample = buildStitchSample(currentCanvas);
    const minHeight = Math.min(previousSample.height, currentSample.height);
    const minOverlap = Math.max(STITCH_MIN_OVERLAP_ROWS, Math.round(minHeight * STITCH_MIN_OVERLAP_RATIO));
    const maxOverlap = Math.max(minOverlap, Math.round(minHeight * STITCH_MAX_OVERLAP_RATIO));
    const patchPlan = buildPatchPlan(currentSample, maxOverlap);

    let best = null;
    let runnerUpScore = Number.POSITIVE_INFINITY;

    for (let overlapRows = minOverlap; overlapRows <= maxOverlap; overlapRows += 1) {
        const metrics = scoreOverlapCandidate(previousSample, currentSample, overlapRows, patchPlan);
        if (!metrics) {
            continue;
        }
        const candidate = { ...metrics, overlapRows };
        if (!best || candidate.score < best.score) {
            if (best) {
                runnerUpScore = best.score;
            }
            best = candidate;
        } else if (candidate.score < runnerUpScore) {
            runnerUpScore = candidate.score;
        }
    }

    if (!best) {
        return 0;
    }

    const confidence = runnerUpScore - best.score;
    const availablePatches = patchPlan.offsets.filter((offset) => offset + patchPlan.patchRows <= best.overlapRows).length;
    const requiredPatches = Math.min(2, Math.max(1, availablePatches));
    const minGap = availablePatches > 1 ? STITCH_MATCH_GAP_THRESHOLD : 0.6;
    const reliableMatch =
        best.usedPatches >= requiredPatches &&
        best.score <= STITCH_MATCH_SCORE_THRESHOLD &&
        confidence >= minGap;
    if (!reliableMatch) {
        return 0;
    }

    const overlapRatio = best.overlapRows / previousSample.height;
    return Math.min(
        previousCanvas.height - 1,
        currentCanvas.height - 1,
        Math.round(previousCanvas.height * overlapRatio),
    );
}

function makeGrayWorkMat(cv, canvas, width) {
    const scale = Math.min(1, width / canvas.width);
    const w = Math.max(1, Math.round(canvas.width * scale));
    const h = Math.max(1, Math.round(canvas.height * scale));

    const src = cv.imread(canvas);
    const resized = new cv.Mat();
    cv.resize(src, resized, new cv.Size(w, h), 0, 0, cv.INTER_AREA);
    src.delete();

    const gray = new cv.Mat();
    cv.cvtColor(resized, gray, cv.COLOR_RGBA2GRAY);
    resized.delete();

    const blurred = new cv.Mat();
    cv.GaussianBlur(gray, blurred, new cv.Size(3, 3), 0, 0, cv.BORDER_DEFAULT);
    gray.delete();

    return { mat: blurred, scale, width: w, height: h };
}

function estimateVerticalOverlapCv(cv, previousCanvas, currentCanvas) {
    const trash = [];
    const track = (mat) => {
        trash.push(mat);
        return mat;
    };

    try {
        const prev = makeGrayWorkMat(cv, previousCanvas, STITCH_CV_WORK_WIDTH);
        const cur = makeGrayWorkMat(cv, currentCanvas, STITCH_CV_WORK_WIDTH);
        track(prev.mat);
        track(cur.mat);

        const sw = prev.width;
        const prevH = prev.height;
        const curH = cur.height;
        const bandH = Math.max(16, Math.round(curH * 0.05));
        const colStart = Math.round(sw * 0.12);
        const colEnd = Math.round(sw * 0.88);
        const colW = Math.max(8, colEnd - colStart);
        const margin = Math.round(curH * 0.015);
        const searchTop = Math.round(prevH * 0.30);
        const searchH = prevH - searchTop;

        if (searchH <= bandH + 2 || colW >= sw) {
            return 0;
        }

        const searchRegion = track(prev.mat.roi(new cv.Rect(0, searchTop, sw, searchH)));

        let best = null;
        for (const fraction of STITCH_CV_BAND_FRACTIONS) {
            const ty = margin + Math.round(curH * fraction);
            if (ty + bandH >= curH) {
                continue;
            }

            const templ = cur.mat.roi(new cv.Rect(colStart, ty, colW, bandH));
            const mean = new cv.Mat();
            const std = new cv.Mat();
            cv.meanStdDev(templ, mean, std);
            const sd = std.doubleAt(0, 0);
            mean.delete();
            std.delete();

            if (sd < 8) {
                templ.delete();
                continue;
            }

            const result = new cv.Mat();
            cv.matchTemplate(searchRegion, templ, result, cv.TM_CCOEFF_NORMED);
            const match = cv.minMaxLoc(result);
            result.delete();
            templ.delete();

            const matchedTop = searchTop + match.maxLoc.y;
            const overlapScaled = ty + (prevH - matchedTop);
            if (overlapScaled <= 0) {
                continue;
            }

            if (!best || match.maxVal > best.confidence) {
                best = { confidence: match.maxVal, overlapScaled, scale: prev.scale };
            }
        }

        if (!best || best.confidence < STITCH_CV_MIN_CONFIDENCE) {
            return 0;
        }

        const overlap = Math.round(best.overlapScaled / best.scale);
        return Math.max(0, Math.min(previousCanvas.height - 1, currentCanvas.height - 1, overlap));
    } finally {
        for (const mat of trash) {
            try {
                mat.delete();
            } catch (_) {
                /* already released */
            }
        }
    }
}

function estimateVerticalOverlap(previousCanvas, currentCanvas, cv) {
    if (cv && cv.Mat) {
        try {
            return estimateVerticalOverlapCv(cv, previousCanvas, currentCanvas);
        } catch (error) {
            console.warn("OpenCV stitching failed, falling back to heuristic.", error);
        }
    }
    return estimateVerticalOverlapHeuristic(previousCanvas, currentCanvas);
}

function buildStitchedCanvas(sourceCanvases, cv = null) {
    if (!sourceCanvases.length) {
        return { canvas: null, matchedSegments: 0 };
    }

    const targetWidth = Math.max(1, Math.round(getMedian(sourceCanvases.map((canvas) => canvas.width))));
    const canvases = sourceCanvases.map((canvas) => resizeCanvasToWidth(canvas, targetWidth));
    const overlaps = [];
    let matchedSegments = 0;
    let totalHeight = canvases[0].height;

    for (let i = 1; i < canvases.length; i += 1) {
        const previous = canvases[i - 1];
        const current = canvases[i];
        const overlap = estimateVerticalOverlap(previous, current, cv);
        overlaps.push(overlap);
        if (overlap > 0) {
            matchedSegments += 1;
        }
        totalHeight += current.height - overlap;
    }

    if (targetWidth > STITCH_MAX_CANVAS_EDGE || totalHeight > STITCH_MAX_CANVAS_EDGE) {
        throw new Error("Combined image exceeds the browser canvas size limit.");
    }
    if (targetWidth * totalHeight > STITCH_MAX_CANVAS_AREA) {
        throw new Error("Combined image is too large to export safely in the browser.");
    }

    const out = document.createElement("canvas");
    out.width = targetWidth;
    out.height = totalHeight;
    const ctx = out.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, out.width, out.height);

    let currentY = 0;
    ctx.drawImage(canvases[0], 0, currentY);
    currentY += canvases[0].height;

    for (let i = 1; i < canvases.length; i += 1) {
        const canvas = canvases[i];
        const overlap = overlaps[i - 1];
        const visibleHeight = canvas.height - overlap;
        if (visibleHeight <= 0) {
            continue;
        }
        ctx.drawImage(canvas, 0, overlap, canvas.width, visibleHeight, 0, currentY, canvas.width, visibleHeight);
        currentY += visibleHeight;
    }

    return { canvas: out, matchedSegments };
}

function addPage(baseCanvas, opts = {}) {
    const sourceCanvas = opts.originalCanvas || baseCanvas;
    const page = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        baseCanvas: copyCanvas(baseCanvas),
        filter: "color",
        hasOriginal: !!sourceCanvas,
        originalCanvas: sourceCanvas ? copyCanvas(sourceCanvas) : null,
        quadPoints: opts.quadPoints ? opts.quadPoints.map(p => ({ x: p.x, y: p.y })) : null,
    };

    if (retakeIndex >= 0) {
        pages[retakeIndex] = page;
        retakeIndex = -1;
        showResultScreen();
        renderResult();
    } else {
        pages.push(page);
        currentPageIndex = pages.length - 1;
        updateThumbnailBar();
        updateNextButtonState();
    }
}

function openSettings() {
    settingsOverlay.classList.remove("hidden");
}

function closeSettings() {
    settingsOverlay.classList.add("hidden");
}

function bindSettingRanges() {
    const sync = () => {
        quadStabilizer.iouThreshold = Number(iouInput.value);
        quadStabilizer.areaDeltaThreshold = Number(areaInput.value);
        quadStabilizer.stableFrameCount = Number(stableInput.value);
        quadStabilizer.enabled = autoToggle.checked;
        iouValue.textContent = quadStabilizer.iouThreshold.toFixed(2);
        areaValue.textContent = quadStabilizer.areaDeltaThreshold.toFixed(2);
        stableValue.textContent = String(quadStabilizer.stableFrameCount);
    };
    iouInput.addEventListener("input", sync);
    areaInput.addEventListener("input", sync);
    stableInput.addEventListener("input", sync);
    autoToggle.addEventListener("change", sync);
    sync();
}

function pointerTap(element, handler) {
    if (!element) return;
    element.addEventListener("click", (event) => {
        event.preventDefault();
        handler(event);
    });
}

function bindFilterButton(element, mode) {
    let handledPointerId = null;

    element.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        handledPointerId = event.pointerId;
        event.preventDefault();
        applyFilter(mode);
    });

    element.addEventListener("click", (event) => {
        event.preventDefault();
        if (handledPointerId !== null) {
            handledPointerId = null;
            return;
        }
        applyFilter(mode);
    });
}

function showScannerScreen() {
    resultScreen.classList.add("hidden");
    scannerScreen.classList.remove("hidden");
    nextBtn.classList.toggle("hidden", retakeIndex >= 0);
    galleryBtn.classList.toggle("hidden", retakeIndex >= 0);
}

function showResultScreen() {
    scannerScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");
}

function hideSaveMenu() {
    saveMenu.classList.add("hidden");
}

function toggleSaveMenu() {
    const hidden = saveMenu.classList.contains("hidden");
    if (!hidden) {
        hideSaveMenu();
        return;
    }
    saveMenu.classList.remove("hidden");
    const rect = saveBtn.getBoundingClientRect();
    saveMenu.style.right = `${Math.max(8, window.innerWidth - rect.right)}px`;
    saveMenu.style.top = `${rect.bottom + 6}px`;
}

// Camera resolution presets. "auto" sends no size constraints (the browser
// picks its default mode); the rest are *ideal* targets so an unsupported
// size falls back to the closest mode the camera offers instead of failing.
// The default preserves the historical behaviour (ideal 1920x1080).
const RESOLUTION_STORAGE_KEY = "docMultiCapture.cameraResolution.v2";
const RESOLUTION_PRESETS = {
    "640x480": [640, 480],
    "1280x720": [1280, 720],
    "1920x1080": [1920, 1080],
    "2560x1440": [2560, 1440],
    "3840x2160": [3840, 2160],
};
let cameraResolution = "1920x1080";

function loadResolutionPreference() {
    try {
        const saved = localStorage.getItem(RESOLUTION_STORAGE_KEY);
        if (saved === "auto" || RESOLUTION_PRESETS[saved]) {
            cameraResolution = saved;
        }
    } catch (_) {
        /* storage can be blocked (privacy mode); the default stands */
    }
    if (resolutionSelect) resolutionSelect.value = cameraResolution;
}

function saveResolutionPreference() {
    try {
        localStorage.setItem(RESOLUTION_STORAGE_KEY, cameraResolution);
    } catch (_) {
        /* see loadResolutionPreference */
    }
}

function resolutionConstraint() {
    const size = RESOLUTION_PRESETS[cameraResolution];
    if (!size) return {};
    return { width: { ideal: size[0] }, height: { ideal: size[1] } };
}

function actualStreamResolution() {
    const track = mediaStream && mediaStream.getVideoTracks()[0];
    const settings = track ? track.getSettings() : {};
    return settings.width && settings.height ? `${settings.width} × ${settings.height}` : null;
}

function syncResolutionHint() {
    if (!resolutionHint) return;
    const actual = actualStreamResolution();
    resolutionHint.textContent =
        (actual ? `Current stream: ${actual}. ` : "") +
        "Higher resolution gives sharper captures; detection runs on a downscaled copy either way.";
}

async function applyResolutionChange() {
    const track = mediaStream && mediaStream.getVideoTracks()[0];
    if (!track) {
        syncResolutionHint();
        return;
    }
    try {
        if (cameraResolution === "auto") {
            // No size constraint to apply in place — restart the camera so
            // the browser picks its own default mode.
            throw new Error("auto preset requires a camera restart");
        }
        await track.applyConstraints(resolutionConstraint());
        syncResolutionHint();
        showToast(`Resolution: ${actualStreamResolution() || cameraResolution.replace("x", " × ")}`);
    } catch (error) {
        // applyConstraints cannot change size on some browsers/devices;
        // restart the same camera through getUserMedia instead.
        console.warn("[scanner] in-place resolution change failed; restarting camera:", error);
        try {
            await initCamera(currentDeviceId, null);
        } catch (_) {
            await initCamera(null, currentFacingMode);
        }
        syncResolutionHint();
        showToast(`Resolution: ${actualStreamResolution() || cameraResolution}`);
    }
}

function bindResolutionSelect() {
    if (!resolutionSelect) return;
    resolutionSelect.addEventListener("change", async () => {
        cameraResolution = resolutionSelect.value;
        saveResolutionPreference();
        await applyResolutionChange();
    });
}

const DEBUG_OVERLAY_STORAGE_KEY = "docMultiCapture.debugOverlay.v1";
let debugOverlayVisible = false;

function updateDebugOverlayVisibility() {
    if (engineHud) {
        engineHud.classList.toggle("hidden", !debugOverlayVisible);
    }
}

function loadDebugOverlayPreference() {
    debugOverlayVisible = false;
    try {
        debugOverlayVisible = localStorage.getItem(DEBUG_OVERLAY_STORAGE_KEY) === "1";
    } catch (_) {
        /* storage can be blocked (privacy mode); default stays off */
    }
    if (debugToggle) debugToggle.checked = debugOverlayVisible;
    updateDebugOverlayVisibility();
}

function saveDebugOverlayPreference() {
    try {
        localStorage.setItem(DEBUG_OVERLAY_STORAGE_KEY, debugOverlayVisible ? "1" : "0");
    } catch (_) {
        /* see loadDebugOverlayPreference */
    }
}

function bindDebugToggle() {
    if (!debugToggle) return;
    debugToggle.addEventListener("change", () => {
        debugOverlayVisible = debugToggle.checked;
        saveDebugOverlayPreference();
        updateDebugOverlayVisibility();
    });
}

async function refreshCameraList() {
    try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        videoInputs = devices.filter((device) => device.kind === "videoinput");
        const track = mediaStream && mediaStream.getVideoTracks()[0];
        const settings = track ? track.getSettings() : {};
        if (settings.deviceId) currentDeviceId = settings.deviceId;
        const index = videoInputs.findIndex((device) => device.deviceId === currentDeviceId);
        if (index >= 0) currentCameraIndex = index;
        switchCameraBtn.classList.toggle("hidden", videoInputs.length < 2);
    } catch (error) {
        console.warn("[scanner] could not enumerate cameras:", error);
        switchCameraBtn.classList.add("hidden");
    }
}

function resetActivePerf() {
    detectionPerf.detectMs = 0;
    detectionPerf.intervalMs = 0;
    detectionPerf.confidence = NaN;
    detectionPerf.lastDoneTs = 0;
    detectionPerf.source = null;
    renderPerfHud();
}

async function initCamera(deviceId = null, facingMode = null) {
    const video = { ...resolutionConstraint() };
    if (deviceId) {
        video.deviceId = { exact: deviceId };
    } else {
        video.facingMode = { ideal: facingMode || currentFacingMode };
    }

    if (mediaStream) {
        for (const track of mediaStream.getTracks()) track.stop();
        mediaStream = null;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
    mediaStream = stream;
    videoElement.srcObject = stream;

    await new Promise((resolve, reject) => {
        const onMetadata = () => {
            videoElement.removeEventListener("loadedmetadata", onMetadata);
            videoElement.play().then(resolve).catch(reject);
        };
        videoElement.addEventListener("loadedmetadata", onMetadata, { once: true });
        // A stream that is already decoded does not fire loadedmetadata again.
        if (videoElement.readyState >= 1) onMetadata();
    });

    if (!overlayResizeBound) {
        window.addEventListener("resize", resizeOverlay);
        overlayResizeBound = true;
    }
    resizeOverlay();
    clearOverlay();
    resetStabilizer();
    resetDocScannerState();
    resetActivePerf();
    await refreshCameraList();
    syncResolutionHint();
}

async function switchCamera() {
    if (switchingCamera || videoInputs.length < 2) return;
    switchingCamera = true;
    switchCameraBtn.disabled = true;
    const previousDeviceId = currentDeviceId;
    const previousFacing = currentFacingMode;
    try {
        const nextIndex = (currentCameraIndex + 1) % videoInputs.length;
        const next = videoInputs[nextIndex];
        currentCameraIndex = nextIndex;
        currentDeviceId = next.deviceId || null;
        try {
            await initCamera(currentDeviceId, null);
        } catch (error) {
            // Some mobile browsers reject an exact device switch even after
            // permission; toggling the facing mode is the fallback that works.
            console.warn("[scanner] deviceId switch failed; trying facingMode:", error);
            currentFacingMode = currentFacingMode === "environment" ? "user" : "environment";
            await initCamera(null, currentFacingMode);
        }
        const label = (next.label || "").toLowerCase();
        if (label.includes("front") || label.includes("user") || label.includes("face")) {
            currentFacingMode = "user";
        } else if (label.includes("back") || label.includes("rear") || label.includes("environment")) {
            currentFacingMode = "environment";
        }
        showToast(`Camera: ${next.label || `Camera ${nextIndex + 1}`}`);
    } catch (error) {
        console.warn("[scanner] camera switch failed:", error);
        // Restore the previous camera so the preview does not go dark.
        try {
            if (previousDeviceId) {
                await initCamera(previousDeviceId, null);
            } else {
                await initCamera(null, previousFacing);
            }
        } catch (_) {
            /* nothing left to try */
        }
        showToast("Could not switch camera.");
    } finally {
        switchingCamera = false;
        switchCameraBtn.disabled = false;
    }
}

async function captureCurrentFrameCanvas() {
    const canvas = document.createElement("canvas");
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoElement, 0, 0);
    return canvas;
}

/** Rectify a frame into a flattened page with the bundled DocScanner engine. */
function normalizeDocument(frameCanvas, points) {
    const clean = canonicalizeQuad(points, frameCanvas.width, frameCanvas.height);
    if (!clean) return null;
    return normalizeWithDocScanner(frameCanvas, clean);
}

/** Rectify a frame with the bundled DocScanner WASM engine. */
function normalizeWithDocScanner(frameCanvas, points) {
    if (!docScanner || !docScannerReady || !Array.isArray(points) || points.length !== 4) {
        return null;
    }
    const clean = canonicalizeQuad(points, frameCanvas.width, frameCanvas.height);
    if (!clean) return null;
    try {
        const width = frameCanvas.width;
        const height = frameCanvas.height;
        const image = frameCanvas.getContext("2d").getImageData(0, 0, width, height);
        const rgba = new Uint8Array(image.data.buffer, image.data.byteOffset, image.data.byteLength);
        const corners = [];
        for (const point of clean) {
            corners.push(point.x / width, point.y / height);
        }
        // mode=0 (natural color, no aggressive MagicColor washout) keeps fine text crisp.
        const page = docScanner.processRgbaPage(rgba, width, height, corners, 0);
        if (!page) return null;
        try {
            const out = document.createElement("canvas");
            out.width = page.width;
            out.height = page.height;
            const data = new Uint8ClampedArray(page.data);
            out.getContext("2d").putImageData(new ImageData(data, page.width, page.height), 0, 0);
            console.info(
                `[scanner] rectified page: ${page.width}x${page.height}`
            );
            return out;
        } finally {
            if (typeof page.free === "function") page.free();
        }
    } catch (error) {
        console.warn("[scanner] DocScanner rectification failed:", error);
        return null;
    }
}

async function performCapture({ autoCaptured = false, quadPoints = null, frameCanvas = null } = {}) {
    if (isCaptureInProgress || coolDown) return;
    isCaptureInProgress = true;
    captureBtn.classList.add("capturing");

    try {
        const frozenCanvas = frameCanvas || await captureCurrentFrameCanvas();
        let activeQuad = quadPoints;

        // For manual tap (or when frameCanvas was just grabbed), run one fresh
        // detection directly on the frozen still frame so corners match the
        // exact pixels being rectified (eliminates motion blur & frame skew).
        if (!activeQuad || !frameCanvas) {
            const fresh = await detectQuadOnStillCanvas(frozenCanvas);
            if (fresh && fresh.quad) {
                activeQuad = fresh.quad;
            } else if (!activeQuad && latestDetectedQuad && (performance.now() - latestDetectedQuadAt) < 400) {
                activeQuad = latestDetectedQuad;
            }
        }

        if (activeQuad && activeQuad.length === 4) {
            activeQuad = canonicalizeQuad(activeQuad, frozenCanvas.width, frozenCanvas.height);
        }

        let resultCanvas = null;
        if (activeQuad && activeQuad.length === 4) {
            resultCanvas = await normalizeDocument(frozenCanvas, activeQuad);
        }

        if (!resultCanvas) {
            resultCanvas = frozenCanvas;
            if (!autoCaptured) {
                showToast("No document detected. Using original image.");
            }
        }

        addPage(resultCanvas, { originalCanvas: frozenCanvas, quadPoints: activeQuad });
        if (autoCaptured) showAutoCaptureIndicator();
    } catch (error) {
        console.error(error);
        showToast("Capture failed.");
    } finally {
        captureBtn.classList.remove("capturing");
        isCaptureInProgress = false;
        coolDown = true;
        setTimeout(() => {
            coolDown = false;
        }, 1500);
    }
}

async function processGalleryFile(file) {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const baseCanvas = document.createElement("canvas");
    baseCanvas.width = bitmap.width;
    baseCanvas.height = bitmap.height;
    baseCanvas.getContext("2d").drawImage(bitmap, 0, 0);
    if (typeof bitmap.close === "function") bitmap.close();

    try {
        const startedAt = performance.now();
        const detection = docScannerReady
            ? await detectQuadOnStillCanvas(baseCanvas)
            : { quad: null, confidence: null, source: null };
        const elapsed = performance.now() - startedAt;
        // One-shot: record the latency and confidence, but not a frame interval -
        // it would be measured across however long the user waited to import.
        recordDetectionPerf(elapsed, detection.confidence, false, detection.source);
        console.info(
            `[scanner] gallery detect: ${elapsed.toFixed(1)} ms ` +
            `(${detection.source || "?"}${Number.isFinite(detection.confidence) ? `, ${Math.round(detection.confidence * 100)}%` : ""})`
        );
        const quad = canonicalizeQuad(detection.quad, baseCanvas.width, baseCanvas.height);

        if (quad) {
            const normalized = normalizeDocument(baseCanvas, quad);
            if (normalized) {
                addPage(normalized, { originalCanvas: baseCanvas, quadPoints: quad });
                updateThumbnailBar();
                updateNextButtonState();
                return;
            }
        }

        showToast("No document boundary found — keeping the full image.");
        addPage(baseCanvas, {});
        updateThumbnailBar();
        updateNextButtonState();
    } catch (error) {
        console.error(error);
        showToast("Failed to process image.");
    }
}

async function processGalleryFiles(files) {
    const images = Array.from(files || []).filter(
        (file) => file && (
            String(file.type || "").startsWith("image/")
            || /\.(png|jpe?g|webp|bmp|gif|avif)$/i.test(file.name || "")
        )
    );
    if (!images.length) {
        showToast("Choose an image file (JPG, PNG, WebP) to scan.");
        return;
    }
    for (let i = 0; i < images.length; i += 1) {
        if (images.length > 1) {
            updateInitStatus(`Scanning image ${i + 1} of ${images.length}…`);
        }
        try {
            await processGalleryFile(images[i]);
        } catch (error) {
            console.error(error);
            showToast(`Could not read ${images[i].name || "image"}.`);
        }
    }
}

// ---------------------------------------------------------------------------
// Detection engine: bundled DocScanner WASM / WebGPU SDK
// ---------------------------------------------------------------------------

function formatPerf(p) {
    if (!p || !p.detectMs) return "— ms";
    const fps = p.intervalMs > 0 ? 1000 / p.intervalMs : 0;
    const confidence = Number.isFinite(p.confidence)
        ? ` · ${Math.round(p.confidence * 100)}%`
        : "";
    return `${p.detectMs.toFixed(1)} ms${fps ? ` · ${fps.toFixed(0)} fps` : ""}${confidence}`;
}

function engineLabel() {
    return `DocScanner · ${docScannerBackend}`;
}

function renderPerfHud() {
    if (!engineHudName || !engineHudMetrics) return;
    engineHudName.textContent = engineLabel();
    engineHudMetrics.textContent = formatPerf(detectionPerf);
    if (engineHudAlt) engineHudAlt.textContent = "";
}

function startDocScannerWorker(license) {
    return new Promise((resolve, reject) => {
        const workerUrl = new URL("vendor/doc-scanner/doc-scanner-worker.js", document.baseURI).href;
        const worker = new Worker(workerUrl, { type: "module" });
        const initId = ++workerReqId;
        const onError = (err) => {
            workerPending.delete(initId);
            worker.terminate();
            reject(new Error(err?.message || "Worker failed to load"));
        };
        worker.addEventListener("error", onError, { once: true });
        worker.onmessage = (event) => {
            const msg = event.data;
            if (!msg) return;
            const entry = workerPending.get(msg.id);
            if (!entry) return;
            workerPending.delete(msg.id);
            if (msg.type === "init") {
                worker.removeEventListener("error", onError);
                if (msg.ok) resolve(msg);
                else {
                    worker.terminate();
                    reject(new Error(msg.error || "Worker init failed"));
                }
            } else {
                entry.resolve(msg);
            }
        };
        workerPending.set(initId, { resolve, reject });
        worker.postMessage({
            type: "init",
            id: initId,
            license,
            analysisSize: DOCSCANNER_MAX_SIDE,
            maxOutputSide: 2400,
            minConfidence: DOCSCANNER_MIN_CONFIDENCE,
        });
        docScannerWorker = worker;
    });
}

async function loadDocScannerEngine() {
    try {
        const url = new URL("vendor/doc-scanner/pkg/doc_scanner_wasm.js", document.baseURI).href;
        const mod = await import(url);
        await mod.default();
        docScannerModule = mod;
        // Present the licence before creating WasmScanner: the embedded model
        // checks licence permission at construction time.
        licenseFailure = null;
        docScannerLicensed = mod.setLicense(DOCSCANNER_LICENSE);
        const licenseState = mod.licenseStatus();
        console.info(
            `[scanner] DocScanner licence: ${licenseState} ` +
            `(accepted=${docScannerLicensed})`
        );
        if (!docScannerLicensed) {
            const payload = readLicensePayload(DOCSCANNER_LICENSE);
            licenseFailure = {
                status: licenseState,
                exp: payload && Number.isFinite(payload.exp) ? payload.exp : null,
            };
            throw new Error(`DocScanner licence ${licenseState} — token expired or invalid`);
        }
        const validPayload = readLicensePayload(DOCSCANNER_LICENSE);
        if (licenseStatusNote && validPayload && Number.isFinite(validPayload.exp)) {
            const validUntil = formatLicenseDate(validPayload.exp);
            if (validUntil) licenseStatusNote.textContent = `Detection licence valid until ${validUntil}`;
        }
        docScanner = mod.WasmScanner.withOptions(DOCSCANNER_MAX_SIDE, 2400, DOCSCANNER_MIN_CONFIDENCE);
        docScanner.setClassicalFallback(false);
        docScannerBackend = "WASM";

        // Prefer WebGPU compute for real-time speed; fall back to a dedicated
        // WASM SIMD Web Worker so the main UI thread never blocks.
        try {
            const gpuUrl = new URL("vendor/doc-scanner/webgpu-engine.js", document.baseURI).href;
            const { createWebGpuDetector } = await import(gpuUrl);
            webGpuDetector = await createWebGpuDetector(mod);
            docScannerBackend = "WebGPU";
            console.info("[scanner] DocScanner WebGPU engine active");
        } catch (gpuError) {
            console.info("[scanner] WebGPU unavailable, starting WASM SIMD Worker:", gpuError?.message || gpuError);
            try {
                await startDocScannerWorker(DOCSCANNER_LICENSE);
                docScannerBackend = "WASM Worker";
            } catch (workerError) {
                console.warn("[scanner] Worker unavailable, using main-thread WASM:", workerError);
                docScannerWorker = null;
                docScannerBackend = "WASM";
            }
        }

        docScannerReady = true;
        console.info(
            `[scanner] DocScanner ready: engine ${mod.engineVersion()}, ` +
            `backend ${docScannerBackend}, detector ${docScanner.detector}`
        );
    } catch (error) {
        docScannerReady = false;
        console.warn("[scanner] DocScanner engine unavailable:", error);
    }
    renderPerfHud();
}

function recordDetectionPerf(ms, confidence, trackInterval = true, source = null) {
    const alpha = 0.2;
    const now = performance.now();
    detectionPerf.detectMs = detectionPerf.detectMs
        ? detectionPerf.detectMs + alpha * (ms - detectionPerf.detectMs)
        : ms;
    detectionPerf.confidence = Number.isFinite(confidence) ? confidence : NaN;
    detectionPerf.source = source;
    if (trackInterval) {
        if (detectionPerf.lastDoneTs) {
            const interval = now - detectionPerf.lastDoneTs;
            if (interval > 0 && interval < 5000) {
                detectionPerf.intervalMs = detectionPerf.intervalMs
                    ? detectionPerf.intervalMs + alpha * (interval - detectionPerf.intervalMs)
                    : interval;
            }
        }
        detectionPerf.lastDoneTs = now;
    }
    renderPerfHud();
}

function normalizedToPixels(corners, width, height) {
    const points = [];
    for (let i = 0; i < 4; i += 1) {
        points.push({ x: corners[i * 2] * width, y: corners[i * 2 + 1] * height });
    }
    return points;
}

function quadAreaFraction(points, width, height) {
    let doubled = 0;
    for (let i = 0; i < 4; i += 1) {
        const a = points[i];
        const b = points[(i + 1) % 4];
        doubled += a.x * b.y - b.x * a.y;
    }
    return (Math.abs(doubled) * 0.5) / Math.max(1, width * height);
}

/** Reject geometry-only results that cannot be a page: slivers, near-full-frame
 *  false positives, or a quad with a collapsed side. When the embedded model is
 *  active, the model's mask coverage gate owns its result. */
function isPlausibleQuad(points, width, height) {
    const area = quadAreaFraction(points, width, height);
    if (area < 0.015 || area > 0.88) return false;
    let minSide = Infinity;
    for (let i = 0; i < 4; i += 1) {
        const a = points[i];
        const b = points[(i + 1) % 4];
        minSide = Math.min(minSide, Math.hypot(b.x - a.x, b.y - a.y));
    }
    return minSide >= Math.min(width, height) * 0.06;
}

function smoothLiveQuad(rawQuad, width, height) {
    const clean = canonicalizeQuad(rawQuad, width, height);
    if (!clean) {
        liveSmoothQuad = null;
        return null;
    }
    if (!liveSmoothQuad) {
        liveSmoothQuad = clean;
        return clean;
    }
    const diag = Math.hypot(width, height) || 1;
    let maxDelta = 0;
    for (let i = 0; i < 4; i += 1) {
        maxDelta = Math.max(maxDelta, Math.hypot(clean[i].x - liveSmoothQuad[i].x, clean[i].y - liveSmoothQuad[i].y));
    }
    const ratio = maxDelta / diag;
    if (ratio > 0.14) {
        liveSmoothQuad = clean;
        return clean;
    }
    const alpha = Math.min(0.85, 0.35 + ratio * 8.0);
    const out = clean.map((p, i) => ({
        x: liveSmoothQuad[i].x + (p.x - liveSmoothQuad[i].x) * alpha,
        y: liveSmoothQuad[i].y + (p.y - liveSmoothQuad[i].y) * alpha,
    }));
    liveSmoothQuad = canonicalizeQuad(out, width, height) || clean;
    return liveSmoothQuad;
}

async function detectWithWebGpu(source, srcW, srcH, { smooth = true } = {}) {
    if (!webGpuDetector || !docScannerModule) {
        return { quad: null, confidence: null, source: "webgpu" };
    }
    if (!webGpuCanvas) {
        webGpuCanvas = document.createElement("canvas");
        webGpuCanvas.width = DOCSCANNER_INPUT_SIZE;
        webGpuCanvas.height = DOCSCANNER_INPUT_SIZE;
        webGpuCtx = webGpuCanvas.getContext("2d", { willReadFrequently: true });
    }
    webGpuCtx.drawImage(source, 0, 0, DOCSCANNER_INPUT_SIZE, DOCSCANNER_INPUT_SIZE);
    const { seg, heatmap, offset } = await webGpuDetector.run(webGpuCanvas);
    const img384 = webGpuCtx.getImageData(0, 0, DOCSCANNER_INPUT_SIZE, DOCSCANNER_INPUT_SIZE);
    const rgba384 = new Uint8Array(img384.data.buffer, img384.data.byteOffset, img384.data.byteLength);
    const decoded = docScannerModule.decodeAndRefineModelOutputs(
        seg,
        heatmap,
        offset,
        rgba384,
        DOCSCANNER_INPUT_SIZE,
        DOCSCANNER_INPUT_SIZE,
    );
    if (!decoded || decoded.length < 9) {
        if (smooth) liveSmoothQuad = null;
        return { quad: null, confidence: null, source: "webgpu" };
    }
    const confidence = decoded[8];
    if (confidence < DOCSCANNER_MIN_CONFIDENCE) {
        if (smooth) liveSmoothQuad = null;
        return { quad: null, confidence, source: "webgpu" };
    }
    const rawQuad = normalizedToPixels(decoded, srcW, srcH);
    const quad = smooth
        ? smoothLiveQuad(rawQuad, srcW, srcH)
        : canonicalizeQuad(rawQuad, srcW, srcH);
    return { quad, confidence, source: "webgpu" };
}

function getDownscaledRgba(source, srcW, srcH) {
    const scale = Math.min(1, DOCSCANNER_MAX_SIDE / Math.max(srcW, srcH));
    const cw = Math.max(16, Math.round(srcW * scale));
    const ch = Math.max(16, Math.round(srcH * scale));
    if (!wasmFrameCanvas) {
        wasmFrameCanvas = document.createElement("canvas");
    }
    if (wasmFrameCanvas.width !== cw || wasmFrameCanvas.height !== ch) {
        wasmFrameCanvas.width = cw;
        wasmFrameCanvas.height = ch;
        wasmFrameCtx = wasmFrameCanvas.getContext("2d", { willReadFrequently: true });
    }
    if (!wasmFrameCtx) {
        wasmFrameCtx = wasmFrameCanvas.getContext("2d", { willReadFrequently: true });
    }
    wasmFrameCtx.drawImage(source, 0, 0, cw, ch);
    const image = wasmFrameCtx.getImageData(0, 0, cw, ch);
    return {
        cw,
        ch,
        rgba: new Uint8Array(image.data.buffer, image.data.byteOffset, image.data.byteLength),
    };
}

function detectWithWorker(source, srcW, srcH) {
    return new Promise((resolve) => {
        if (!docScannerWorker) {
            resolve({ quad: null, confidence: null, source: null });
            return;
        }
        const { cw, ch, rgba } = getDownscaledRgba(source, srcW, srcH);
        const copy = rgba.slice();
        const id = ++workerReqId;
        workerPending.set(id, {
            resolve: (msg) => {
                if (!msg || !msg.corners) {
                    resolve({ quad: null, confidence: msg?.confidence ?? null, source: msg?.source || "worker" });
                    return;
                }
                const quad = canonicalizeQuad(normalizedToPixels(msg.corners, srcW, srcH), srcW, srcH);
                resolve({ quad, confidence: msg.confidence, source: msg.source || "worker" });
            },
            reject: () => resolve({ quad: null, confidence: null, source: "worker" }),
        });
        docScannerWorker.postMessage(
            { type: "detect", id, buffer: copy.buffer, width: cw, height: ch, timestamp: performance.now() },
            [copy.buffer],
        );
    });
}

function detectQuadSyncFromSource(source, srcW, srcH) {
    if (!docScannerReady || !docScanner || !srcW || !srcH) {
        return { quad: null, confidence: null, source: null };
    }
    const { cw, ch, rgba } = getDownscaledRgba(source, srcW, srcH);
    const detector = docScanner.detector;
    const det = docScanner.detectRgba(rgba, cw, ch, 0, performance.now());
    if (!det) return { quad: null, confidence: null, source: detector };
    try {
        // Read the getters once (each copies out of wasm memory), then free: this
        // runs per frame, and leaving every result to the GC grows the heap.
        const quad = canonicalizeQuad(normalizedToPixels(det.corners, srcW, srcH), srcW, srcH);
        const valid = quad && (docScanner.hasModel || isPlausibleQuad(quad, srcW, srcH));
        return {
            quad: valid ? quad : null,
            confidence: det.confidence,
            source: detector,
        };
    } finally {
        det.free();
    }
}

async function detectQuadOnStillCanvas(canvas) {
    if (!docScannerReady || !canvas || !canvas.width || !canvas.height) {
        return { quad: null, confidence: null, source: null };
    }
    if (webGpuDetector) {
        return detectWithWebGpu(canvas, canvas.width, canvas.height, { smooth: false });
    }
    docScanner.reset();
    try {
        return detectQuadSyncFromSource(canvas, canvas.width, canvas.height);
    } finally {
        docScanner.reset();
    }
}

async function detectCurrentFrame() {
    const vw = videoElement.videoWidth;
    const vh = videoElement.videoHeight;
    if (!vw || !vh || !docScannerReady) {
        return { quad: null, confidence: null, source: null };
    }
    if (webGpuDetector) {
        return detectWithWebGpu(videoElement, vw, vh, { smooth: true });
    }
    if (docScannerWorker) {
        return detectWithWorker(videoElement, vw, vh);
    }
    return detectQuadSyncFromSource(videoElement, vw, vh);
}

async function scanLoop() {
    if (!isScanning) return;

    if (isProcessingFrame || isCaptureInProgress) {
        scanLoopId = requestAnimationFrame(scanLoop);
        return;
    }

    isProcessingFrame = true;
    let quad = null;
    try {
        const startedAt = performance.now();
        const detection = await detectCurrentFrame();
        recordDetectionPerf(performance.now() - startedAt, detection.confidence, true, detection.source);
        quad = detection.quad;

        if (quad) {
            latestDetectedQuad = quad;
            latestDetectedQuadAt = performance.now();
            drawOverlay(quad);

            if (!lastQuad) {
                lastQuad = quad;
                stableCounter = 1;
            } else if (isQuadStable(quad, lastQuad)) {
                stableCounter += 1;
                lastQuad = quad;
            } else {
                stableCounter = 0;
                lastQuad = quad;
            }

            if (quadStabilizer.enabled && stableCounter >= quadStabilizer.stableFrameCount) {
                resetStabilizer();
                const frameCanvas = await captureCurrentFrameCanvas();
                await performCapture({ autoCaptured: true, quadPoints: quad, frameCanvas });
            }
        } else {
            clearOverlay();
            resetStabilizer();
        }
    } catch (error) {
        console.warn("[scanner] detection failed:", error);
        clearOverlay();
    }

    isProcessingFrame = false;
    if (isScanning) {
        scanLoopId = requestAnimationFrame(scanLoop);
    }
}

function startScanning() {
    if (isScanning) return;
    isScanning = true;
    scanLoop();
}

function stopScanning() {
    isScanning = false;
    manualCapturePending = false;
    if (captureTimeoutId) {
        clearTimeout(captureTimeoutId);
        captureTimeoutId = null;
    }
    if (scanLoopId) {
        cancelAnimationFrame(scanLoopId);
        scanLoopId = null;
    }
    clearOverlay();
}

function renderResult() {
    if (pages.length === 0) {
        showScannerScreen();
        return;
    }

    currentPageIndex = Math.max(0, Math.min(currentPageIndex, pages.length - 1));
    const page = pages[currentPageIndex];
    const filtered = buildFilteredCanvas(page);

    const rect = resultCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cw = Math.round(rect.width * dpr);
    const ch = Math.round(rect.height * dpr);
    if (cw > 0 && ch > 0) {
        resultCanvas.width = cw;
        resultCanvas.height = ch;
    }

    const scale = Math.min(resultCanvas.width / filtered.width, resultCanvas.height / filtered.height);
    const dw = Math.round(filtered.width * scale);
    const dh = Math.round(filtered.height * scale);
    const dx = Math.round((resultCanvas.width - dw) / 2);
    const dy = Math.round((resultCanvas.height - dh) / 2);

    resultCtx.imageSmoothingEnabled = true;
    resultCtx.imageSmoothingQuality = "high";
    resultCtx.clearRect(0, 0, resultCanvas.width, resultCanvas.height);
    resultCtx.drawImage(filtered, dx, dy, dw, dh);

    pageIndicator.textContent = `${currentPageIndex + 1} / ${pages.length}`;
    prevPageBtn.classList.toggle("disabled", currentPageIndex <= 0);
    nextPageBtn.classList.toggle("disabled", currentPageIndex >= pages.length - 1);
    editBtn.classList.toggle("disabled", !page.originalCanvas);
    setFilterButtons(page.filter);
}

function showResultPage() {
    showResultScreen();
    stopScanning();
    renderResult();
}

function applyFilter(mode) {
    if (pages.length === 0) return;
    pages[currentPageIndex].filter = mode;
    renderResult();
}

function openSort() {
    if (pages.length < 2) {
        showToast("Need at least 2 pages to reorder.");
        return;
    }
    const workingOrder = pages.map((_, i) => i);
    let dragIdx = -1;

    function rebuild() {
        sortList.innerHTML = "";
        workingOrder.forEach((pageIdx, pos) => {
            const item = document.createElement("div");
            item.className = "dsc-sort-item";
            item.draggable = true;
            item.dataset.pos = pos;

            item.addEventListener("dragstart", (e) => {
                dragIdx = pos;
                item.classList.add("dragging");
                e.dataTransfer.effectAllowed = "move";
            });
            item.addEventListener("dragend", () => {
                item.classList.remove("dragging");
                dragIdx = -1;
                sortList.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
            });
            item.addEventListener("dragover", (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                sortList.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
                item.classList.add("drag-over");
            });
            item.addEventListener("dragleave", () => {
                item.classList.remove("drag-over");
            });
            item.addEventListener("drop", (e) => {
                e.preventDefault();
                item.classList.remove("drag-over");
                const dropPos = Number(item.dataset.pos);
                if (dragIdx >= 0 && dragIdx !== dropPos) {
                    const [moved] = workingOrder.splice(dragIdx, 1);
                    workingOrder.splice(dropPos, 0, moved);
                    rebuild();
                }
            });

            // Touch drag support
            let touchClone = null;
            let touchStartPos = pos;
            item.addEventListener("touchstart", (e) => {
                touchStartPos = pos;
                dragIdx = pos;
                const touch = e.touches[0];
                touchClone = item.cloneNode(true);
                touchClone.style.position = "fixed";
                touchClone.style.left = touch.clientX - 30 + "px";
                touchClone.style.top = touch.clientY - 24 + "px";
                touchClone.style.width = item.offsetWidth + "px";
                touchClone.style.opacity = "0.8";
                touchClone.style.zIndex = "200";
                touchClone.style.pointerEvents = "none";
                document.body.appendChild(touchClone);
                item.classList.add("dragging");
            }, { passive: true });
            item.addEventListener("touchmove", (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                if (touchClone) {
                    touchClone.style.left = touch.clientX - 30 + "px";
                    touchClone.style.top = touch.clientY - 24 + "px";
                }
                const overEl = document.elementFromPoint(touch.clientX, touch.clientY);
                sortList.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
                if (overEl) {
                    const overItem = overEl.closest(".dsc-sort-item");
                    if (overItem && overItem.dataset.pos !== undefined) {
                        overItem.classList.add("drag-over");
                    }
                }
            });
            item.addEventListener("touchend", (e) => {
                item.classList.remove("dragging");
                if (touchClone) { touchClone.remove(); touchClone = null; }
                const touch = e.changedTouches[0];
                const overEl = document.elementFromPoint(touch.clientX, touch.clientY);
                sortList.querySelectorAll(".drag-over").forEach(el => el.classList.remove("drag-over"));
                if (overEl) {
                    const overItem = overEl.closest(".dsc-sort-item");
                    if (overItem && overItem.dataset.pos !== undefined) {
                        const dropPos = Number(overItem.dataset.pos);
                        if (dragIdx >= 0 && dragIdx !== dropPos) {
                            const [moved] = workingOrder.splice(dragIdx, 1);
                            workingOrder.splice(dropPos, 0, moved);
                            rebuild();
                        }
                    }
                }
                dragIdx = -1;
            });

            const thumb = buildFilteredCanvas(pages[pageIdx]);
            const img = document.createElement("img");
            img.src = thumb.toDataURL("image/png");
            img.draggable = false;

            const label = document.createElement("span");
            label.className = "dsc-sort-label";
            label.textContent = "Page " + (pageIdx + 1);

            const moves = document.createElement("div");
            moves.className = "dsc-sort-moves";
            [
                { glyph: "\u2191", label: "Move page up", delta: -1 },
                { glyph: "\u2193", label: "Move page down", delta: 1 },
            ].forEach(({ glyph, label: ariaLabel, delta }) => {
                const target = pos + delta;
                const moveBtn = document.createElement("button");
                moveBtn.type = "button";
                moveBtn.className = "dsc-sort-move";
                moveBtn.textContent = glyph;
                moveBtn.setAttribute("aria-label", `${ariaLabel}: page ${pageIdx + 1}`);
                if (target < 0 || target >= workingOrder.length) moveBtn.disabled = true;
                moveBtn.addEventListener("click", (event) => {
                    event.stopPropagation();
                    if (target < 0 || target >= workingOrder.length) return;
                    const [moved] = workingOrder.splice(pos, 1);
                    workingOrder.splice(target, 0, moved);
                    rebuild();
                });
                moves.appendChild(moveBtn);
            });

            item.appendChild(img);
            item.appendChild(label);
            item.appendChild(moves);
            sortList.appendChild(item);
        });
    }

    rebuild();
    sortOverlay.classList.remove("hidden");

    sortDoneBtn.onclick = () => {
        pages = workingOrder.map(i => pages[i]);
        currentPageIndex = 0;
        sortOverlay.classList.add("hidden");
        renderResult();
        updateThumbnailBar();
    };
}

function openEdit() {
    const page = pages[currentPageIndex];
    if (!page.originalCanvas) {
        showToast("No source image available for editing.");
        return;
    }

    const quadPoints = page.quadPoints && page.quadPoints.length === 4
        ? page.quadPoints.map(p => ({ x: p.x, y: p.y }))
        : createDefaultQuadPoints(page.originalCanvas);

    editState = {
        originalCanvas: page.originalCanvas,
        quadPoints,
        draggingCorner: -1,
        imgRect: null,
    };
    resultScreen.classList.add("hidden");
    editScreen.classList.remove("hidden");
    requestAnimationFrame(renderEditCanvas);
}

function renderEditCanvas() {
    if (!editState) return;
    const rect = editCanvasEl.getBoundingClientRect();
    const cw = Math.round(rect.width);
    const ch = Math.round(rect.height);
    if (cw === 0 || ch === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    editCanvasEl.width = Math.round(cw * dpr);
    editCanvasEl.height = Math.round(ch * dpr);
    editCtx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    editCtx2.imageSmoothingEnabled = true;
    editCtx2.imageSmoothingQuality = "high";

    const img = editState.originalCanvas;
    const scale = Math.min(cw / img.width, ch / img.height);
    const imgW = Math.round(img.width * scale);
    const imgH = Math.round(img.height * scale);
    const imgX = Math.round((cw - imgW) / 2);
    const imgY = Math.round((ch - imgH) / 2);
    editState.imgRect = { x: imgX, y: imgY, w: imgW, h: imgH };

    editCtx2.clearRect(0, 0, cw, ch);
    editCtx2.drawImage(img, imgX, imgY, imgW, imgH);

    const pts = editState.quadPoints.map(p => ({
        x: imgX + (p.x / img.width) * imgW,
        y: imgY + (p.y / img.height) * imgH,
    }));

    editCtx2.beginPath();
    editCtx2.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 4; i++) editCtx2.lineTo(pts[i].x, pts[i].y);
    editCtx2.closePath();
    editCtx2.fillStyle = "rgba(106,196,187,0.2)";
    editCtx2.fill();
    editCtx2.strokeStyle = "#6ac4bb";
    editCtx2.lineWidth = 2;
    editCtx2.stroke();

    const HANDLE_R = 14;
    pts.forEach((p, i) => {
        editCtx2.beginPath();
        editCtx2.arc(p.x, p.y, HANDLE_R, 0, Math.PI * 2);
        editCtx2.fillStyle = i === editState.draggingCorner ? "#fe8e14" : "#6ac4bb";
        editCtx2.fill();
        editCtx2.strokeStyle = "#fff";
        editCtx2.lineWidth = 2;
        editCtx2.stroke();
    });
}

function editFindCorner(cx, cy) {
    if (!editState || !editState.imgRect) return -1;
    const ir = editState.imgRect;
    const img = editState.originalCanvas;
    for (let i = 0; i < editState.quadPoints.length; i++) {
        const p = editState.quadPoints[i];
        const px = ir.x + (p.x / img.width) * ir.w;
        const py = ir.y + (p.y / img.height) * ir.h;
        if (Math.hypot(px - cx, py - cy) < 30) return i;
    }
    return -1;
}

function cancelEdit() {
    editState = null;
    editScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");
}

async function applyEdit() {
    if (!editState) return;
    editApplyBtn.disabled = true;
    try {
        const normalized = await normalizeDocument(editState.originalCanvas, editState.quadPoints);
        if (!normalized) {
            showToast("Normalization failed. Adjust corners and try again.");
            return;
        }
        pages[currentPageIndex].baseCanvas = copyCanvas(normalized);
        pages[currentPageIndex].quadPoints = editState.quadPoints.map(p => ({ x: p.x, y: p.y }));
        editState = null;
        editScreen.classList.add("hidden");
        resultScreen.classList.remove("hidden");
        renderResult();
        updateThumbnailBar();
    } catch (e) {
        console.error(e);
        showToast("Edit failed: " + (e?.message || "Unknown error"));
    } finally {
        editApplyBtn.disabled = false;
    }
}

function downloadUrl(url, fileName) {
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
}

function downloadDataUrl(dataUrl, fileName) {
    downloadUrl(dataUrl, fileName);
}

function exportImages() {
    if (!pages.length) return;
    const stamp = Date.now();
    pages.forEach((page, i) => {
        const canvas = buildFilteredCanvas(page);
        downloadDataUrl(canvas.toDataURL("image/png"), `document_${stamp}_${i + 1}.png`);
    });
    showToast(pages.length > 1 ? `${pages.length} images exported.` : "Image exported.");
}

async function exportLongImage() {
    if (!pages.length) return;

    try {
        showToast("Stitching images\u2026", 6000);
        let cv = null;
        try {
            cv = await ensureOpenCv();
        } catch (loadError) {
            console.warn("OpenCV.js unavailable, using built-in matcher.", loadError);
        }

        const filteredCanvases = pages.map((page) => buildFilteredCanvas(page));
        const { canvas, matchedSegments } = buildStitchedCanvas(filteredCanvases, cv);
        if (!canvas) return;

        const stamp = Date.now();
        downloadDataUrl(canvas.toDataURL("image/png"), `document_${stamp}_stitched.png`);
        if (matchedSegments) {
            showToast(cv ? "Long image stitched with OpenCV." : "Long image stitched.");
        } else {
            showToast("Long image exported (no overlap detected; pages stacked).", 2800);
        }
    } catch (error) {
        console.error(error);
        showToast(error?.message || "Failed to export long image.", 2800);
    }
}

async function exportPdf() {
    if (!pages.length) {
        showToast("No pages to export yet.");
        return;
    }
    if (!window.jspdf) {
        showToast("The PDF library is still loading. Try again in a moment.");
        return;
    }
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ unit: "pt", format: "a4" });

    for (let i = 0; i < pages.length; i++) {
        const canvas = buildFilteredCanvas(pages[i]);
        const imageData = canvas.toDataURL("image/jpeg", 0.95);
        if (i > 0) pdf.addPage("a4", "portrait");

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
        const drawWidth = canvas.width * ratio;
        const drawHeight = canvas.height * ratio;
        const x = (pageWidth - drawWidth) / 2;
        const y = (pageHeight - drawHeight) / 2;

        pdf.addImage(imageData, "JPEG", x, y, drawWidth, drawHeight);
    }

    const blob = pdf.output("blob");
    const blobUrl = URL.createObjectURL(blob);
    downloadUrl(blobUrl, `document_${Date.now()}.pdf`);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
    showToast("PDF downloaded.");
}

async function importFiles(files) {
    if (licenseFailure) return;
    const list = Array.from(files || []);
    if (!list.length) return;
    startScreen.classList.add("hidden");
    initOverlay.classList.remove("hidden");
    updateInitStatus(list.length > 1 ? `Scanning ${list.length} images…` : "Scanning image…");
    // Let the overlay paint before the detector blocks the main thread.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    try {
        await processGalleryFiles(list);
    } finally {
        initOverlay.classList.add("hidden");
    }
    if (pages.length) showResultPage();
}

function showStartScreen() {
    stopScanning();
    scannerScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    editScreen.classList.add("hidden");
    if (licenseScreen) licenseScreen.classList.add("hidden");
    startScreen.classList.remove("hidden");
}

/** Decode the payload segment of the offline licence token (no verification,
 *  only used to show the human-readable expiry date in the UI). */
function readLicensePayload(token) {
    try {
        const part = String(token || "").split(".")[0].replace(/-/g, "+").replace(/_/g, "/");
        if (!part) return null;
        const padded = part + "=".repeat((4 - (part.length % 4)) % 4);
        const payload = JSON.parse(new TextDecoder().decode(
            Uint8Array.from(atob(padded), (ch) => ch.charCodeAt(0))
        ));
        return payload && typeof payload === "object" ? payload : null;
    } catch (_) {
        return null;
    }
}

function formatLicenseDate(unixSeconds) {
    if (!Number.isFinite(unixSeconds)) return null;
    try {
        return new Date(unixSeconds * 1000).toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            timeZone: "UTC",
            timeZoneName: "short",
        });
    } catch (_) {
        return new Date(unixSeconds * 1000).toUTCString();
    }
}

function showLicenseScreen(info) {
    stopScanning();
    startScreen.classList.add("hidden");
    scannerScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    editScreen.classList.add("hidden");
    if (licenseScreen) licenseScreen.classList.remove("hidden");
    const status = info && info.status ? info.status : "invalid";
    const expired = status === "expired";
    const dateText = info ? formatLicenseDate(info.exp) : null;
    if (licenseTitle) {
        licenseTitle.textContent = expired
            ? "The scanner licence has expired"
            : "The scanner licence is not valid";
    }
    if (licenseWhen) {
        if (expired && dateText) licenseWhen.textContent = `expired on ${dateText}`;
        else if (expired) licenseWhen.textContent = "has expired";
        else if (status === "unset") licenseWhen.textContent = "is not configured";
        else licenseWhen.textContent = "is invalid";
    }
}

async function startCameraFlow({ fromResult = false } = {}) {
    if (licenseFailure) return false;
    if (startError) startError.textContent = "";
    initOverlay.classList.remove("hidden");
    updateInitStatus("Requesting camera access…");
    try {
        await initCamera();
    } catch (error) {
        console.warn("[scanner] camera unavailable:", error);
        initOverlay.classList.add("hidden");
        let reason = "Your browser or device did not provide a camera stream.";
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            reason = "Camera access requires a secure page (HTTPS or localhost).";
        } else if (error && error.name === "NotAllowedError") {
            reason = "Camera permission was blocked. Allow camera access in the address bar, or import images instead.";
        } else if (error && error.name === "NotFoundError") {
            reason = "No camera was found on this device. Import images instead.";
        }
        if (fromResult) {
            showToast("Camera is unavailable. You can import more images instead.", 4000);
            return false;
        }
        if (startError) startError.textContent = `Could not start the camera. ${reason}`;
        showStartScreen();
        return false;
    }
    initOverlay.classList.add("hidden");
    startScreen.classList.add("hidden");
    showScannerScreen();
    startScanning();
    return true;
}

async function ensureCamera() {
    if (mediaStream && mediaStream.getVideoTracks().some((track) => track.readyState === "live")) {
        return true;
    }
    return startCameraFlow({ fromResult: true });
}

function wireEvents() {
    pointerTap(settingsBtn, openSettings);
    pointerTap(closeSettingsBtn, closeSettings);
    pointerTap(saveSettingsBtn, closeSettings);
    settingsOverlay.addEventListener("click", (event) => {
        if (event.target === settingsOverlay) closeSettings();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        if (!settingsOverlay.classList.contains("hidden")) {
            closeSettings();
        } else if (!saveMenu.classList.contains("hidden")) {
            hideSaveMenu();
        } else if (!editScreen.classList.contains("hidden")) {
            cancelEdit();
        }
    });

    pointerTap(startCameraBtn, () => startCameraFlow());
    pointerTap(startImportBtn, () => galleryInput.click());
    pointerTap(licenseRetryBtn, () => window.location.reload());

    pointerTap(switchCameraBtn, switchCamera);
    if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
        navigator.mediaDevices.addEventListener("devicechange", refreshCameraList);
    }

    if (appRoot) {
        const hasFiles = (event) => event.dataTransfer && Array.from(event.dataTransfer.types || []).includes("Files");
        appRoot.addEventListener("dragenter", (event) => {
            if (!hasFiles(event)) return;
            event.preventDefault();
            appRoot.classList.add("is-dragging");
        });
        appRoot.addEventListener("dragover", (event) => {
            if (!hasFiles(event)) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
            appRoot.classList.add("is-dragging");
        });
        appRoot.addEventListener("dragleave", (event) => {
            if (!appRoot.contains(event.relatedTarget)) appRoot.classList.remove("is-dragging");
        });
        appRoot.addEventListener("drop", (event) => {
            if (!hasFiles(event)) return;
            event.preventDefault();
            appRoot.classList.remove("is-dragging");
            importFiles(event.dataTransfer.files);
        });
    }

    pointerTap(captureBtn, async () => {
        if (coolDown || isCaptureInProgress) return;
        manualCapturePending = false;
        if (captureTimeoutId) {
            clearTimeout(captureTimeoutId);
            captureTimeoutId = null;
        }
        resetStabilizer();
        await performCapture({ autoCaptured: false });
    });

    pointerTap(galleryBtn, () => galleryInput.click());
    galleryInput.addEventListener("change", (event) => {
        const files = Array.from(event.target.files || []);
        galleryInput.value = "";
        if (files.length) importFiles(files);
    });

    pointerTap(nextBtn, () => {
        if (!pages.length) return;
        currentPageIndex = Math.max(0, pages.length - 1);
        showResultPage();
    });

    pointerTap(continueBtn, async () => {
        const ready = await ensureCamera();
        if (!ready) return;
        showScannerScreen();
        startScanning();
    });

    pointerTap(retakeBtn, async () => {
        if (!pages.length) return;
        retakeIndex = currentPageIndex;
        const ready = await ensureCamera();
        if (!ready) {
            retakeIndex = -1;
            return;
        }
        showScannerScreen();
        startScanning();
        showToast("Capture a new image to replace this page.");
    });

    pointerTap(editBtn, () => {
        if (!pages.length) return;
        openEdit();
    });

    pointerTap(rotateBtn, () => {
        if (!pages.length) return;
        pages[currentPageIndex].baseCanvas = rotateCanvas90(pages[currentPageIndex].baseCanvas);
        renderResult();
        updateThumbnailBar();
    });

    pointerTap(sortBtn, openSort);
    pointerTap(saveBtn, toggleSaveMenu);
    pointerTap(savePdfBtn, async () => {
        hideSaveMenu();
        await exportPdf();
    });
    pointerTap(saveImagesBtn, () => {
        hideSaveMenu();
        exportImages();
    });
    pointerTap(saveLongImageBtn, () => {
        hideSaveMenu();
        exportLongImage();
    });

    document.addEventListener("pointerdown", (event) => {
        if (!saveMenu.contains(event.target) && event.target !== saveBtn) {
            hideSaveMenu();
        }
    });

    pointerTap(prevPageBtn, () => {
        if (currentPageIndex <= 0) return;
        currentPageIndex -= 1;
        renderResult();
    });

    pointerTap(nextPageBtn, () => {
        if (currentPageIndex >= pages.length - 1) return;
        currentPageIndex += 1;
        renderResult();
    });

    bindFilterButton(filterColorBtn, "color");
    bindFilterButton(filterGrayBtn, "grayscale");
    bindFilterButton(filterBinaryBtn, "binary");

    editCanvasEl.addEventListener("pointerdown", (e) => {
        if (!editState) return;
        const rect = editCanvasEl.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const corner = editFindCorner(cx, cy);
        if (corner >= 0) {
            editState.draggingCorner = corner;
            editCanvasEl.setPointerCapture(e.pointerId);
            e.preventDefault();
        }
    });

    editCanvasEl.addEventListener("pointermove", (e) => {
        if (!editState || editState.draggingCorner < 0) return;
        e.preventDefault();
        const rect = editCanvasEl.getBoundingClientRect();
        const cx = e.clientX - rect.left;
        const cy = e.clientY - rect.top;
        const ir = editState.imgRect;
        const imgW = editState.originalCanvas.width;
        const imgH = editState.originalCanvas.height;
        const x = Math.max(0, Math.min(imgW, ((cx - ir.x) / ir.w) * imgW));
        const y = Math.max(0, Math.min(imgH, ((cy - ir.y) / ir.h) * imgH));
        editState.quadPoints[editState.draggingCorner] = { x, y };
        renderEditCanvas();
    });

    editCanvasEl.addEventListener("pointerup", () => {
        if (!editState) return;
        editState.draggingCorner = -1;
        renderEditCanvas();
    });

    pointerTap(editCancelBtn, cancelEdit);
    pointerTap(editApplyBtn, applyEdit);
}

async function bootstrap() {
    loadResolutionPreference();
    loadDebugOverlayPreference();
    bindSettingRanges();
    bindResolutionSelect();
    bindDebugToggle();
    wireEvents();
    initOverlay.classList.remove("hidden");
    updateInitStatus("Loading document detection engine…");
    await loadDocScannerEngine();
    initOverlay.classList.add("hidden");
    if (licenseFailure) {
        showLicenseScreen(licenseFailure);
        return;
    }
    if (!docScannerReady && startError) {
        startError.textContent =
            "The document detection engine could not start in this browser. Try the latest Chrome, Edge, Firefox, or Safari.";
    }
    showStartScreen();
}

bootstrap();
