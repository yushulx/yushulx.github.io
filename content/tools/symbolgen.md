---
title: "SymbolGen — Barcode, MRZ, Label, Receipt & Stamp Generator"
date: 2026-12-31
lastmod: 2026-12-31
description: "Explore 102 live samples of the SymbolGen WebAssembly SDK: 62 barcode and 2D code samples (all 61 symbologies plus a Dense QR), 12 structured payloads (MRZ, GS1, AAMVA, EMV...), 12 labels, cards and document templates, 14 MICR, OMR, receipt, stamp and calibration marks, and Art QR — all rendered locally in your browser."
summary: "A free browser-based SymbolGen generator covering 102 live samples: barcodes and 2D codes, MRZ and other structured payloads, shipping labels, boarding passes, ID cards, receipts, stamps, MICR checks, OMR sheets, calibration charts and Art QR. Hit Random sample to switch, inspect the code, and download PNG or SVG."
keywords: ["SymbolGen", "barcode generator", "QR code generator", "MRZ generator", "passport MRZ page", "GS1 label generator", "UDI label generator", "AAMVA ID card generator", "boarding pass generator", "tax stamp generator", "receipt generator", "stamp generator", "MICR check generator", "OMR answer sheet generator", "camera calibration chart generator", "Art QR code generator", "WebAssembly", "document image generator"]
tags: ["developer", "tool"]
tool_category: "Developer Tools"
weight: 55
app: "symbolgen"
app_version: "20261231f"
hide_from_home: true
features: ["102 live samples", "5 generator families", "PNG & SVG export"]
cover:
  image: "/images/tools/symbolgen-preview.jpg"
  alt: "SymbolGen Generator screen showing an MRZ passport page preview, the code snippet panel and a gallery of 102 samples including barcodes, labels, receipts and stamps"
  caption: "SymbolGen Generator: 102 live samples of the SDK, from barcodes and 2D codes to MRZ passport pages, GS1 labels, receipts, stamps, MICR checks, OMR sheets and Art QR."
tool_hint: 'Tip: Hit <strong>Random sample</strong> (or press <strong>R</strong>) to jump across all 102 samples, switch families with the tabs above the preview, or click any card in the gallery to inspect its request fields and SDK snippet.'
howto_name: "How to explore the SymbolGen generator"
howto_time: "PT1M"
schema_subcategory: "Barcode, MRZ & Document Image Generator"
schema_requirements: "Requires JavaScript and WebAssembly; runs entirely in the browser with no upload"
howto:
  - name: "Pick a generator family"
    text: "Use the family tabs above the preview to browse Symbologies, Structured Payloads, Document Templates, Marks and Art QR, or stay on All 102."
  - name: "Switch samples with Random"
    text: "Press Random sample or the R key to jump to another sample within the current family filter. The arrow buttons step through samples in order."
  - name: "Inspect the live sample"
    text: "The preview, counter and info panel show what the SymbolGen SDK produces, together with the sample payload or request fields, geometry and a copyable JavaScript snippet."
  - name: "Download or copy"
    text: "Save barcodes and payload carriers as PNG or SVG, save labels, passes, marks and Art QR as full-resolution PNG, or copy the payload and code to use in your own app."
faqs:
  - q: "Is this SymbolGen generator free?"
    a: "Yes. All 102 samples run entirely in your browser with no account, watermark, upload, or install."
  - q: "Is this only a barcode generator?"
    a: "No. SymbolGen is a generator for machine-readable marks and document images. This page showcases 62 barcode and 2D code samples (all 61 symbologies plus a Dense QR), 12 structured payloads (including MRZ, GS1, AAMVA, IATA BCBP, EMV, VIN, tax stamp, vCard, NDEF, HIBCC, ISBT 128 and UIC 918.3), 12 document templates such as passport MRZ pages, ID cards, boarding passes, shipping labels and UDI labels, 14 marks and test charts including receipts, stamps, signatures, MICR checks, OMR sheets and calibration targets, plus Art QR styles with scannability reports."
  - q: "Are the passport, ID card, boarding pass and tax-stamp samples real?"
    a: "No. They are synthetic specimens rendered by the SDK. They carry SPECIMEN, TEST ONLY or NOT VALID notices by design and must not be used as real documents."
  - q: "Are my data or images uploaded?"
    a: "No. Encoding, payload building, layout and rendering all run locally via WebAssembly; nothing you generate leaves your device."
  - q: "Can I use the same engine in my own project?"
    a: "Yes. The symbolgen JavaScript SDK works in browsers and Node.js and exposes toPng, toSvg, buildPayload, validatePayload, renderTemplate, renderMark and renderArtQr. It is open source under MIT OR Apache-2.0."
---

{{< tldr >}}
This is a **free online SymbolGen generator** that showcases **102 live samples** of the SymbolGen WebAssembly SDK: **62 barcode and 2D code samples** (all 61 symbologies plus a Dense QR), **12 structured payloads** (MRZ, GS1, AAMVA, BCBP, EMV, VIN, tax stamp, vCard, NDEF, HIBCC, ISBT 128, UIC 918.3), **12 document templates** (passport MRZ pages, ID cards, visas, boarding passes, shipping and UDI labels), **14 marks and test charts** (MICR checks, OMR sheets, receipts, stamps, signatures, calibration targets) and **2 Art QR styles**. Switch with **Random sample**, inspect the payload or request and the JavaScript snippet, then download PNG or SVG where supported.
{{< /tldr >}}

## What this SymbolGen generator does

SymbolGen is a pure-Rust engine compiled to WebAssembly for generating machine-readable marks and document images. This page renders one live sample for every major surface of the SDK, so you can explore the full range without installing anything: barcodes and 2D codes, structured payloads, document layouts, and non-barcode marks used for payment, OCR, camera calibration and print-quality testing.

## What you can generate

| Family | Samples | What is included |
| --- | --- | --- |
| Symbology samples | 62 | QR Code and Dense QR (high-density version 40, 177 × 177), Micro QR, rMQR, GS1 QR, Data Matrix, rectangular Data Matrix, Aztec, MaxiCode, DotCode, PDF417, MicroPDF417, Han Xin, Grid Matrix, EAN/UPC, Code 128 (A/B/C), Code 39/93/11/32, Codabar, ITF-14, MSI, Pharmacode, Industrial/Matrix/IATA 2 of 5, GS1-128, GS1 Composites, the GS1 DataBar family, postal 4-state codes, Mailmark, Japan Post, FIM, Telepen, Kodak PATCH and more |
| Structured Payloads | 12 | GS1 element strings, AAMVA, IATA BCBP boarding passes, EMVCo payment QR, VIN, ICAO 9303 MRZ (TD1/TD2/TD3/MRVA/MRVB), tax stamps, vCard, NFC NDEF, HIBCC, ISBT 128 and UIC 918.3 rail tickets |
| Document Templates | 12 | Bare symbol, retail product label, GS1 shipping label, GS1 Sunrise 2027 label, GS1 UDI label, AAMVA ID card, boarding pass (paper and wallet), MRZ passport page, MRZ ID card, MRZ visa and tax stamp label |
| Marks & Test Images | 14 | MICR check line, OMR answer sheet, checkerboard, dot grid, ChArUco board, SFR slanted edge, grayscale and colour chart, distortion grid, print quality card, receipt, OCR text block, specimen stamp, procedural signature and microtext |
| Art QR | 2 | Stylised QR codes with rounded or dot modules, gradients and rounded or circle finder styles, each with a scannability report |

## More than a barcode generator

The **MRZ** samples are a good example of what else the SDK produces: the MRZ passport page, ID card and visa templates lay out specimen document pages with ICAO 9303 machine-readable zones, while the MRZ payload builder produces the validated TD1/TD2/TD3/MRVA/MRVB text lines with check digits. The **Dense QR** sample is a high-density version-40 QR code (177 × 177 modules, 46 alignment patterns) carrying a long UPI-style payment link of the kind widely used in India; pass `version: 40` (or a long payload, up to 2,953 bytes at EC level L) to produce the same density, while the **QR Code** sample next to it shows the same encoder on a short payload at EC level H. The **receipt** and **stamp** marks render thermal-style OCR receipts and circular official-style stamps from structured fields. Other marks cover MICR checks, OMR answer sheets with ground-truth answers, and camera calibration or print-quality charts with exact geometry metadata. Document templates add GS1 shipping labels, UDI labels, retail labels, ID cards, boarding passes and tax-stamp labels.

## How to use this tool

1. **Pick a generator family.** Use the family tabs above the preview to browse Symbologies, Structured Payloads, Document Templates, Marks and Art QR, or stay on All 102.
2. **Switch samples with Random.** Press Random sample or the R key to jump to another sample within the current family filter; the arrow buttons step through samples in order.
3. **Inspect the live sample.** The preview, counter and info panel show what the SymbolGen SDK produces, together with the sample payload or request fields, geometry and a copyable JavaScript snippet.
4. **Download or copy.** Save barcodes and payload carriers as PNG or SVG, save labels, passes, marks and Art QR as full-resolution PNG, or copy the payload and code to use in your own app.

## Built on the SymbolGen JavaScript SDK

Every sample is produced locally by [SymbolGen](/projects/symbolgen/), a pure-Rust generator compiled to WebAssembly. The same engine ships as the `symbolgen` package for browsers and Node.js:

```js
import { SymbolGen } from 'symbolgen';

const sg = await SymbolGen.init();                                // barcode / 2D symbol
const png = sg.toPng({ symbology: 'qrcode', text: 'HELLO', scale: 7 });

const mrz = sg.buildPayload('mrz', { format: 'td3', surname: 'ERIKSSON', /* ... */ });
const page = sg.renderTemplate('mrz_passport_page', { fields: { record: { /* ... */ } } });
const receipt = sg.renderMark('receipt', { fields: { store: 'SYMBOLGEN MARKET', /* ... */ } });
const art = sg.renderArtQr({ text: 'https://example.com', shape: 'rounded' });
```

The SDK also covers payload validation and fixes, parse round-trips, logo budget checks, SVG/RGBA/module-matrix output and synthetic degradation datasets. Source code and SDK archives are on [GitHub](https://github.com/yushulx/symbolgen).

## Related tools

- [Art QR Code Generator](/tools/art-qr-code-generator/) - focused Art QR editor with gradients, module shapes and a detailed scannability report.
- [Medical Device Label Generator](/tools/medical-label-generator/) - ISBT 128 and HIBCC labels with Data Matrix symbols.
- [UIC 918.3 Rail Ticket Generator](/tools/rail-ticket-generator/) - rail ticket payloads and Aztec, PDF417, QR or Data Matrix barcodes.
- [OMR Answer Sheet Generator](/tools/omr-answer-sheet-generator/) - configurable OMR sheets with ground-truth bubble geometry.
- [MICR Check Generator](/tools/micr-check-generator/) - E-13B and CMC-7 check layouts.
- [Receipt & OCR Test Document Generator](/tools/receipt-ocr-test-document-generator/) - receipts and text blocks for OCR testing.
- [Document Security Mark Generator](/tools/document-security-mark-generator/) - stamps, signatures and microtext.
