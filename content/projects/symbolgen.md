---
title: "SymbolGen"
date: 2026-12-30
description: "Pure-Rust generator for 49 barcode and 2D symbologies, structured payloads (GS1, MRZ, AAMVA…), and reproducible test datasets on six platforms."
tags: ["rust", "barcode", "qr", "gs1", "mrz"]
weight: 5
featured: true
project: symbolgen
github: "https://github.com/yushulx/symbolgen"
registry: "https://github.com/yushulx/symbolgen/releases"
registryLabel: "Releases"
demo: "https://www.dynamsoft.com/codepool/demos/barcode-qrcode-generator/"
license: "MIT OR Apache-2.0"
install: "git clone https://github.com/yushulx/symbolgen"
platforms: ["Windows", "Linux", "macOS", "Android", "iOS", "Web (WASM)"]
lastmod: 2026-12-30
cover:
  image: "/images/symbolgen-barcode-generator.png"
  alt: "The SymbolGen-powered barcode and QR code generator demo showing a 2 x 3 grid of 1D and 2D symbols"
  caption: "The browser demo, running SymbolGen as WebAssembly: ITF, DotCode, Pharmacode, Aztec Code, PDF417, and QR Code in one 2 × 3 grid."
  relative: false
faqs:
  - q: "What is SymbolGen?"
    a: "A pure-Rust generator for machine-readable marks: 49 barcode and 2D symbologies, eight structured payload profiles (GS1, AAMVA, BCBP, EMV, VIN, MRZ, Tax Stamp, vCard), RGBA/PNG/SVG and raw module-matrix rendering, and deterministic degraded test datasets with benchmark ground truth. One codebase builds for Windows, Linux, macOS, Android, iOS, and Web (WASM); it is open source under MIT OR Apache-2.0."
  - q: "Do I need a Dynamsoft license key?"
    a: "No. SymbolGen is pure Rust and fully open source: encoding, rendering, payload building, and dataset synthesis all run locally with no license key. The recognition packages on this site (`flutter_barcode_sdk`, `flutter_capture_vision`) decode images and do need a Dynamsoft license (trial available); SymbolGen generates the symbols and images they read."
  - q: "Which symbologies can it encode?"
    a: "49 in total: retail and logistics 1D (EAN-13/8, UPC-A/E, Code 128/39/93/11/32, Codabar, ITF/ITF-14, MSI, Pharmacode, Industrial and Matrix 2 of 5, GS1-128 and GS1-128 Composite), Kodak/TWAIN Patch codes, stacked and matrix 2D (QR, Micro QR, GS1 QR, GS1 Digital Link QR, Data Matrix ECC200 square and rectangular, GS1 Data Matrix, PDF417, MicroPDF417, Aztec, MaxiCode, DotCode, GS1 DotCode), and postal 4-state codes (RM4SCC, KIX, POSTNET, PLANET, Intelligent Mail, Australia Post). Every matrix encoder implements Reed-Solomon, placement, and masking in Rust and is verified against golden module matrices."
  - q: "How do I call it from JavaScript, C, or the command line?"
    a: "The repository ships several surfaces: Rust crates behind the `symbolgen` facade; a C ABI (`symbolgen.h`, `symbolgen.dll` / `libsymbolgen.so` / `libsymbolgen.dylib`); WebAssembly with a high-level ESM wrapper (`symbolgen.mjs`: `SymbolGen.init()`, `toPng()`, `toSvg()`, `toRgba()`, `matrix()`) plus a classic `window.SymbolGen` global; and the `symbolgen` CLI (`encode`, `payload`, `dataset`, `symbologies`, `profiles`). Prebuilt SDK archives for every platform are attached to GitHub Releases."
  - q: "What are the synthetic datasets for?"
    a: "`symbolgen-synth` renders encoded symbols onto backgrounds, applies seeded degradations (blur, motion blur, perspective, noise, glare, occlusion, contrast, resampling…), and computes the ground truth — payload, corners, visibility — from the same transform that moved the pixels. Output follows the `barcode-benchmark/1.0` and `mrz-benchmark/1.0` schemas as deterministic ZIP archives, so scanner benchmarks are reproducible. Run `symbolgen dataset barcode`, or use `window.SymbolGenSynth` in the browser."
---

{{< tldr >}}
**SymbolGen** is a pure-Rust, cross-platform generator for machine-readable marks: **49 barcode and 2D symbologies**, eight structured payload profiles (GS1, AAMVA, BCBP, EMV, VIN, MRZ, Tax Stamp, vCard), RGBA/PNG/SVG and raw module-matrix rendering, and deterministic degraded test datasets with benchmark ground truth. One codebase builds for Windows, Linux, macOS, Android, iOS, and Web (WASM) — no C toolchain, no license key. MIT OR Apache-2.0.
{{< /tldr >}}

**The generation side of the scanning pipeline: 49 barcodes, structured payloads, and stress-test datasets, all in pure Rust.** SymbolGen builds for Windows, Linux, macOS, Android, iOS, and the browser (WebAssembly) from one codebase, with no C toolchain and no license key.

{{< figure src="/images/symbolgen-barcode-generator.png" alt="The SymbolGen-powered barcode and QR code generator demo showing a 2 x 3 grid of 1D and 2D symbols" caption="The browser demo, running SymbolGen as WebAssembly: ITF, DotCode, Pharmacode, Aztec Code, PDF417, and QR Code in one 2 × 3 grid." >}}

The recognition packages on this site — [Flutter Barcode SDK](/projects/flutter-barcode-sdk/) and [Flutter Capture Vision](/projects/flutter-capture-vision/) — decode what SymbolGen generates; the live demos on [Dynamsoft CodePool](https://www.dynamsoft.com/codepool/demos/barcode-qrcode-generator/) run it locally in the browser.

## Install

Prebuilt SDK archives (Windows x64, Linux x86_64, macOS arm64, Android, iOS, Web/WASM) and `SHA256SUMS.txt` are attached to [GitHub Releases](https://github.com/yushulx/symbolgen/releases). To build from source (Rust 1.85+):

```bash
git clone https://github.com/yushulx/symbolgen
cd symbolgen
cargo build --release
```

## Quick start

```rust
use symbolgen::{encode_with_options, render_png, EncodeOptions, SymbologyId};

let symbol = encode_with_options(
    SymbologyId::QrCode,
    "HELLO",
    &EncodeOptions { ec_level: Some("H".into()), ..Default::default() },
)?;
let png = render_png(&symbol, &Default::default())?;
```

In the browser, the WebAssembly build exposes the same engine through an ESM wrapper (`sdks/web/symbolgen.mjs`):

```js
import { SymbolGen } from './vendor/symbolgen/symbolgen.mjs';

const sg = await SymbolGen.init({ wasmUrl: './vendor/symbolgen/symbolgen_bg.wasm' });
const png = sg.toPng({ symbology: 'qrcode', text: 'HELLO', scale: 8 }); // Uint8Array
const svg = sg.toSvg({
  symbology: 'gs1-128', text: '(01)09501101530003(10)L0001', includetext: true,
});
```

The `symbolgen` CLI (`cargo install --path crates/symbolgen-cli`) covers encoding, payload validation, and dataset generation:

```bash
symbolgen encode -s qrcode -t HELLO -f svg > hello.svg
symbolgen encode -s gs1datamatrix -t '(01)09506000134352(10)L2601A' -f png -o gs1.png
symbolgen payload build -p vin \
  --fields '{"wmi":"1HG","vds":"CM826","year":"2003","plant":"A","serial":"004352"}'
symbolgen dataset barcode --seed monday --samples 4 --preset mixed --zip barcode-stress.zip
```

## What it generates

| Area | What you get |
| --- | --- |
| Retail and logistics 1D | EAN-13/8, UPC-A/E, Code 128 (auto A/B/C), Code 39/93/11/32, Codabar, ITF/ITF-14, MSI, Pharmacode, Industrial and Matrix 2 of 5, GS1-128 and GS1-128 Composite (CC-A/CC-B/CC-C) |
| Stacked and matrix 2D | QR Code, Micro QR (M1–M4), GS1 QR, GS1 Digital Link QR, Data Matrix ECC200 (square and rectangular/DMRE), GS1 Data Matrix, PDF417, MicroPDF417, Aztec (full, compact, rune), MaxiCode, DotCode, GS1 DotCode |
| Document and postal | Kodak/TWAIN Patch codes (Patch 1, 2, 3, 4, 6, T); Royal Mail RM4SCC, KIX, USPS POSTNET, PLANET, Intelligent Mail, Australia Post 4-State |
| Rendering | RGBA, PNG, SVG, and raw module matrices; built-in bitmap HRI font, rotation, custom colours |
| Payload profiles | GS1, AAMVA (v8/v9/v10, 71 jurisdictions), IATA BCBP (with ECDSA P-256 signing), EMVCo MPM (TLV + CRC-16), VIN, MRZ (ICAO 9303 TD1/TD2/TD3/MRVA/MRVB), Tax Stamp, vCard |
| Synthetic datasets | Seeded degradations with computed ground truth: `barcode-benchmark/1.0`, `mrz-benchmark/1.0`, and tax-stamp scenes |

## Structured payloads

Every profile in `symbolgen-payload` shares one contract: `build_payload`, `validate_payload` (issues carry machine-readable codes and optional fixes), `parse_payload`, `apply_fix`, and `expected_fields` as independent ground truth. MRZ is a payload profile rather than a symbology, so ICAO 9303 lines with check digits, composite digits, and transliteration can be built or validated without hand-computing anything:

```rust
use symbolgen::payload::build_payload;
let mrz = build_payload("mrz", &serde_json::json!({
    "format": "td3", "issuingState": "UTO", "surname": "ERIKSSON",
    "givenNames": "ANNA MARIA", "documentNumber": "L898902C3",
    "nationality": "UTO", "birthDate": "740812", "sex": "F",
    "expiryDate": "120415", "optionalData": "ZE184226B"
}))?;
```

## Bindings

| Surface | Entry point |
| --- | --- |
| Rust | `symbolgen` facade over `symbolgen-core`, `symbolgen-render`, `symbolgen-payload`, and `symbolgen-synth` |
| C ABI | `symbolgen.h` plus `symbolgen.dll` / `libsymbolgen.so` / `libsymbolgen.dylib` (JSON in, strings and buffers out) |
| WebAssembly | `symbolgen.mjs` ESM wrapper, raw `wasm-bindgen` exports, or the classic `window.SymbolGen` global |
| CLI | `symbolgen encode`, `payload`, `dataset`, `symbologies`, `profiles` |
