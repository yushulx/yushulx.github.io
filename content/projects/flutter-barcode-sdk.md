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
install: "flutter pub add flutter_barcode_sdk"
platforms: ["Android", "iOS", "Web", "Windows", "Linux", "macOS"]
lastmod: 2026-12-11
cover:
  image: "/images/barcode-example.jpg"
  alt: "The flutter_barcode_sdk example app decoding barcodes from an image"
  caption: "The example app: QR Code, Code 128, and EAN-13 decoded from an image file, with an annotation overlay."
  relative: false
faqs:
  - q: "Which platforms does Flutter Barcode SDK support?"
    a: "Android, iOS, web, Windows, Linux, and macOS, all behind one Dart API. Install with `flutter pub add flutter_barcode_sdk`."
  - q: "Which barcode formats can it decode?"
    a: "1D and 2D symbologies including QR/Micro QR, Data Matrix, PDF417, Aztec, MaxiCode, DotCode; Code 39/93/128/11/32, Codabar, Interleaved 2 of 5, EAN-8/13, UPC-A/E and more; the GS1 DataBar family; postal codes; and Patch Code / GS1 Composite / Pharmacode. Narrow the search with setBarcodeFormats()."
  - q: "Do I need a license, and does it capture camera frames?"
    a: "It wraps the Dynamsoft Barcode Reader SDKs, so a license key is required (30-day trial available). It does not open cameras: decode an image file with decodeFile() or feed raw buffers with decodeImageBuffer(), e.g. from flutter_lite_camera."
  - q: "Why is it split into eight pub packages, and what is macOS error -10030?"
    a: "pub.dev caps one package at 100 MB, so each platform's native libraries ship in their own endorsed package. On macOS, bundle the SDK Templates/ and Models/ folders into the host app via the documented Podfile post_install snippet, otherwise initialization fails with InitSettings error -10030."
---

{{< tldr >}}
A cross-platform Flutter plugin for barcode reading — **one Dart API on Android, iOS, web, Windows, Linux, and macOS**. It wraps each platform's native Dynamsoft Barcode Reader SDK behind a single stable contract (`decodeFile()` / `decodeImageBuffer()`), decodes 1D and 2D barcodes from files or raw camera frames, and needs a Dynamsoft license key (trial available). Install: `flutter pub add flutter_barcode_sdk`.
{{< /tldr >}}

**A cross-platform Flutter plugin for barcode reading — one codebase, six platforms.** The plugin wraps the Dynamsoft Barcode Reader SDK of each platform behind a single, stable Dart API, and decodes 1D and 2D barcodes from image files or raw camera frames.

{{< figure src="/images/barcode-example.jpg" alt="The flutter_barcode_sdk example app decoding barcodes from an image" caption="The example app: QR Code, Code 128, and EAN-13 decoded from an image file, with an annotation overlay." >}}

Sibling package: [flutter_capture_vision](/projects/flutter-capture-vision/) adds passport/ID MRZ recognition and document boundary detection on the same six platforms.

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

