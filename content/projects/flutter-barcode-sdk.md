---
title: "Flutter Barcode SDK"
date: 2026-12-08
description: "One Dart API for 1D and 2D barcode recognition on Android, iOS, web, Windows, Linux, and macOS."
tags: ["flutter", "barcode", "dynamsoft"]
weight: 10
featured: true
project: flutter-barcode-sdk
github: "https://github.com/yushulx/flutter_barcode_sdk"
registry: "https://pub.dev/packages/flutter_barcode_sdk"
registryLabel: "pub.dev"
demo: "https://www.dynamsoft.com/codepool/demos/flutter-barcode-sdk-scanner/"
license: "MIT"
platforms: ["Android", "iOS", "Web", "Windows", "Linux", "macOS"]
---

**A cross-platform Flutter plugin for barcode reading — one codebase, six platforms.** The plugin wraps the Dynamsoft Barcode Reader SDK of each platform behind a single, stable Dart API, and decodes 1D and 2D barcodes from image files or raw camera frames.

{{< figure src="/images/barcode-example.jpg" alt="The flutter_barcode_sdk example app decoding barcodes from an image" caption="The example app: QR Code, Code 128, and EAN-13 decoded from an image file, with an annotation overlay." >}}

It was the first package I built for this problem, and everything else on this site grew out of it: the same six-platform architecture now also powers [flutter_capture_vision](/projects/flutter-capture-vision/), which adds passport/ID MRZ recognition and document boundary detection.

## Why it exists

Flutter has excellent barcode plugins for mobile. What it did not have, when I started, was a barcode SDK that behaved the same way on **Windows, Linux, macOS, and the web** — the platforms where a lot of enterprise scanning actually happens (kiosks, POS terminals, document intake desks, web portals).

Dynamsoft's own Flutter edition targets Android and iOS. So this package takes a different route: it is a **federated Flutter plugin** that binds each platform's native Dynamsoft SDK directly, so app developers write one `decodeImageBuffer()` call and it runs everywhere.

## Highlights

- **Six platforms, one API** — Android, iOS, web, Windows, Linux, and macOS.
- **Camera-agnostic decoder** — accepts a file path or a raw pixel buffer (`width`, `height`, `stride`, pixel format, rotation), so it composes with any camera plugin. The examples use [flutter_lite_camera](/projects/flutter-lite-camera/).
- **Wide symbology coverage** — QR/Micro QR, Data Matrix, PDF417, Aztec, MaxiCode, DotCode; Code 39/93/128/11/32, Codabar, Interleaved 2 of 5, EAN-8/13, UPC-A/E, MSI, Telepen; the full GS1 DataBar family; postal codes; Patch Code, GS1 Composite, and Pharmacode.
- **Template-driven tuning** — `getParameters()` / `setParameters()` expose the Dynamsoft JSON parameter tree, so you can trade speed for accuracy per app.
- **Self-hosted web bundle** — no CDN `<script>` tag: the JS/WASM build ships as package assets and is loaded at runtime, which keeps apps offline-capable and CSP-friendly.

## Install

```bash
flutter pub add flutter_barcode_sdk
```

You need a Dynamsoft license key (a 30-day trial is available). The SDK binaries for each platform ship inside the endorsed platform packages, so there is nothing else to wire up — except on macOS, where the `Templates` and `Models` resource folders must be bundled by the app itself (the platform package README has the `Podfile` snippet).

## Quick start

```dart
import 'package:flutter_barcode_sdk/flutter_barcode_sdk.dart';

final reader = FlutterBarcodeSdk();
await reader.setLicense('YOUR-LICENSE-KEY');
await reader.init();

// From an image file
final results = await reader.decodeFile('assets/receipt.png');
for (final barcode in results) {
  print('${barcode.format}: ${barcode.text}');
}
```

Live scanning is the same call, fed with camera frames:

```dart
final results = await reader.decodeImageBuffer(
  bytes, width, height, stride,
  ImagePixelFormat.IPF_RGB_888.index,
  rotation, // 0 / 90 / 180 / 270
);
```

## How it is built

The package is a monorepo of eight pub packages: the app-facing facade, a platform interface, and one implementation per platform (Android, iOS, web, Windows, Linux, macOS). On native platforms the facade talks to the platform over a `MethodChannel`; on the web it swaps in a Dart-only JS-interop implementation.

The split is forced by pub.dev, not by taste: **a single package is capped at 100 MB**, and all six platforms' native libraries cannot fit in one. Per-platform packages share the budget, so each stays publishable.
