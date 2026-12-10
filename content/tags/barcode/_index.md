---
title: "Barcode"
description: "1D and 2D barcode and QR code recognition from a single Dart API on six platforms, plus the symbologies and tuning behind it."
---

Barcode recognition here means decoding **1D symbologies** (Code 39/93/128, EAN-13, UPC, GS1 DataBar…) and **2D codes** (QR, Data Matrix, PDF417, Aztec…) from an image file or a raw camera frame — the same call on every platform. Format selection is a bitmask (`setBarcodeFormats()`), which doubles as a performance lever on mobile, and the full Dynamsoft parameter tree stays reachable for tuning speed versus accuracy.

**Start here:**

- [Flutter Barcode SDK](/projects/flutter-barcode-sdk/) — one Dart API, six platforms
- [Flutter Capture Vision](/projects/flutter-capture-vision/) — barcodes plus MRZ and document detection in one request
- [How I Built flutter_barcode_sdk: One Flutter Codebase, Six Platforms](/posts/flutter-barcode-sdk-one-codebase-six-platforms/) — symbology table and decoder design
- [Which barcode symbologies are supported?](/posts/flutter-barcode-sdk-one-codebase-six-platforms/#which-barcode-symbologies-are-supported) — the full symbology list

Related topics: [Flutter](/tags/flutter/), [Camera](/tags/camera/), [MRZ](/tags/mrz/).
