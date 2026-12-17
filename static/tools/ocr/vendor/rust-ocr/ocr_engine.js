/**
 * Browser bridge combining `ocr_wasm` (Rust preprocessing, DB post-processing,
 * perspective cropping, CTC word-quad decoding, XY-Cut reading order, .dsocr
 * unpacking) with `onnxruntime-web` (WebGPU / WASM SIMD graph execution).
 *
 * Exposes `window.LiteOcr` for both standalone HTML pages and Flutter Web
 * (`sdks/flutter_ocr/lib/src/ocr_web.dart`).
 */
import init, * as wasm from "./pkg/ocr_wasm.js";

let wasmReady = null;
let ortLib = null;

async function ensureWasm() {
  if (!wasmReady) {
    wasmReady = init();
  }
  await wasmReady;
}

function getOrt() {
  if (ortLib) return ortLib;
  if (typeof globalThis.ort !== "undefined") {
    ortLib = globalThis.ort;
    return ortLib;
  }
  throw new Error(
    "onnxruntime-web (`window.ort`) is not loaded. Include ort.min.js before ocr_engine.js."
  );
}

async function createOrtSession(bytes, preferredEps) {
  const ort = getOrt();
  const eps = preferredEps || ["webgpu", "wasm"];
  for (const ep of eps) {
    try {
      const session = await ort.InferenceSession.create(bytes, {
        executionProviders: [ep],
        graphOptimizationLevel: "all",
      });
      return { session, ep };
    } catch (_) {
      // Fall through to next provider (e.g. webgpu -> wasm).
    }
  }
  const session = await ort.InferenceSession.create(bytes, {
    executionProviders: ["wasm"],
  });
  return { session, ep: "wasm" };
}

class BrowserOcrEngine {
  constructor(detSession, recSession, clsSession, pipeline, backendName) {
    this._det = detSession;
    this._rec = recSession;
    this._cls = clsSession;
    this._pipe = pipeline;
    this.backend = backendName;
    this.ready = Promise.resolve();
  }

  setOptions(opts = {}) {
    this._pipe.setOptions(
      opts.maxSide ?? 960,
      opts.detThresh ?? 0.30,
      opts.boxThresh ?? 0.50,
      opts.unclipRatio ?? 1.50,
      opts.minScore ?? 0.50,
      opts.recBatch ?? 8,
      opts.useOrientation ?? true,
      opts.includeWords ?? true,
      opts.reverseRtl ?? false
    );
  }

  async recognizeRgba(rgba, width, height, rotationDegrees = 0) {
    const ort = getOrt();
    const bytes = rgba instanceof Uint8Array ? rgba : new Uint8Array(rgba);

    const t0 = performance.now();
    const detIn = this._pipe.prepareDet(bytes, width, height, rotationDegrees);
    const detInputName = this._det.inputNames[0];
    const detTensor = new ort.Tensor("float32", detIn.tensor, [
      1,
      3,
      detIn.height,
      detIn.width,
    ]);
    const detOutMap = await this._det.run({ [detInputName]: detTensor });
    const detOut = detOutMap[this._det.outputNames[0]];
    const dims = detOut.dims;
    const mapH = dims[dims.length - 2];
    const mapW = dims[dims.length - 1];
    const nLines = this._pipe.decodeDetAndCrop(detOut.data, mapW, mapH);
    const detMs = performance.now() - t0;

    const t1 = performance.now();
    if (nLines > 0) {
      if (this._cls) {
        const clsBuf = this._pipe.prepareClsTensor();
        if (clsBuf.length > 0) {
          const clsTensor = new ort.Tensor("float32", clsBuf, [
            nLines,
            3,
            80,
            160,
          ]);
          const clsOutMap = await this._cls.run({
            [this._cls.inputNames[0]]: clsTensor,
          });
          const clsOut = clsOutMap[this._cls.outputNames[0]];
          const clsClasses = clsOut.dims[clsOut.dims.length - 1];
          this._pipe.applyClsProbs(clsOut.data, clsClasses);
        }
      }

      const nBatches = this._pipe.planRecBatches();
      const recInputName = this._rec.inputNames[0];
      const recOutputName = this._rec.outputNames[0];
      for (let b = 0; b < nBatches; b++) {
        const batch = this._pipe.prepareRecBatch(b);
        const recTensor = new ort.Tensor("float32", batch.tensor, [
          batch.batch,
          3,
          48,
          batch.width,
        ]);
        const recOutMap = await this._rec.run({ [recInputName]: recTensor });
        const recOut = recOutMap[recOutputName];
        const steps = recOut.dims[1];
        const classes = recOut.dims[2];
        this._pipe.feedRecBatch(b, recOut.data, steps, classes);
      }
    }
    const recMs = performance.now() - t1;
    return this._pipe.finalizeJson(detMs, recMs);
  }

  dispose() {
    if (this._pipe) {
      this._pipe.clear();
      this._pipe.free();
      this._pipe = null;
    }
  }
}

export async function createFromBundle(bundleBytes, options = {}) {
  await ensureWasm();
  const bytes =
    bundleBytes instanceof Uint8Array
      ? bundleBytes
      : new Uint8Array(bundleBytes);
  const parsed = wasm.parseBundle(bytes);
  try {
    const detRes = await createOrtSession(parsed.detBytes());
    const recRes = await createOrtSession(parsed.recBytes());
    const clsBytes = parsed.clsBytes();
    const clsRes = clsBytes ? await createOrtSession(clsBytes) : null;
    const pipe = new wasm.WasmOcrPipeline(parsed.dictText);
    const engine = new BrowserOcrEngine(
      detRes.session,
      recRes.session,
      clsRes ? clsRes.session : null,
      pipe,
      detRes.ep.toUpperCase()
    );
    engine.setOptions(options);
    return engine;
  } finally {
    parsed.free();
  }
}

export async function createFromModels(detBytes, recBytes, clsBytes, dictText, options = {}) {
  await ensureWasm();
  const recArr = recBytes instanceof Uint8Array ? recBytes : new Uint8Array(recBytes);
  const resolvedDict = dictText || wasm.extractOnnxCharset(recArr);
  if (!resolvedDict) {
    throw new Error("No character dictionary supplied or embedded in recognizer ONNX.");
  }
  const detRes = await createOrtSession(
    detBytes instanceof Uint8Array ? detBytes : new Uint8Array(detBytes)
  );
  const recRes = await createOrtSession(recArr);
  const clsRes = clsBytes
    ? await createOrtSession(clsBytes instanceof Uint8Array ? clsBytes : new Uint8Array(clsBytes))
    : null;
  const pipe = new wasm.WasmOcrPipeline(resolvedDict);
  const engine = new BrowserOcrEngine(
    detRes.session,
    recRes.session,
    clsRes ? clsRes.session : null,
    pipe,
    detRes.ep.toUpperCase()
  );
  engine.setOptions(options);
  return engine;
}

export async function initLiteOcr() {
  await ensureWasm();
  const api = {
    version: () => wasm.engineVersion(),
    setLicense: (text) => wasm.setLicense(text),
    licenseStatus: () => wasm.licenseStatus(),
    clearLicense: () => wasm.clearLicense(),
    createFromBundle,
    createFromModels,
  };
  globalThis.LiteOcr = api;
  return api;
}

if (typeof window !== "undefined") {
  initLiteOcr().catch((e) => console.error("LiteOcr WASM init failed:", e));
}
