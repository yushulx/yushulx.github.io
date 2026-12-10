---
title: "Flutter Capture Vision"
date: 2026-12-09
description: "Barcode scanning, MRZ (passport/ID) recognition, and document boundary detection from one Dart API, on six platforms."
tags: ["flutter", "barcode", "mrz", "document", "dynamsoft"]
weight: 20
featured: true
project: flutter-capture-vision
github: "https://github.com/yushulx/flutter_capture_vision"
registry: "https://pub.dev/packages/flutter_capture_vision"
registryLabel: "pub.dev"
demo: "https://www.dynamsoft.com/codepool/demos/flutter-capture-vision-scanner/"
license: "MIT"
platforms: ["Android", "iOS", "Web", "Windows", "Linux", "macOS"]
lastmod: 2026-12-11
cover:
  image: "/images/capture-vision-example.jpg"
  alt: "The flutter_capture_vision example app showing MRZ results"
  caption: "The example app: MRZ recognized from a passport image and parsed into fields."
  relative: false
faqs:
  - q: "What can Flutter Capture Vision do?"
    a: "Run any combination of three tasks per request on six platforms: barcode reading (VisionTask.barcode), MRZ recognition for passports and ID cards (VisionTask.mrz), and document boundary detection returning the four page corners (VisionTask.documentDetection)."
  - q: "How is it different from flutter_barcode_sdk?"
    a: "flutter_barcode_sdk decodes barcodes only and is the smaller bundle. flutter_capture_vision adds MRZ parsing and document detection through the Dynamsoft Capture Vision router, with custom DCV templates supported via initSettings()."
  - q: "Which MRZ formats and platform versions are supported?"
    a: "TD3 passports (two lines of 44 characters), TD1 ID cards (three lines of 30), and TD2 (two lines of 36), returned as parsed fields. Requirements: Android minSdkVersion 21, iOS 16+, and HTTPS or localhost on the web."
  - q: "Do I need a license?"
    a: "Yes. Initialize with a Dynamsoft license key: `await vision.initialize(licenseKey: 'YOUR-LICENSE-KEY')`. Install with `flutter pub add flutter_capture_vision`."
---

{{< tldr >}}
One Dart API for **barcode scanning, MRZ (passport/ID) recognition, and document boundary detection** on Android, iOS, web, Windows, Linux, and macOS. Each request runs any subset of the three `VisionTask`s through the Dynamsoft Capture Vision router (license key required, trial available); MRZ results return parsed fields with check digits validated. Install: `flutter pub add flutter_capture_vision`.
{{< /tldr >}}

**The sequel to [flutter_barcode_sdk](/projects/flutter-barcode-sdk/).** After the barcode plugin was in use, people kept asking for the two things a barcode decoder cannot do: reading **passports and ID cards** (the machine-readable zone), and finding the **four corners of a document** so it can be cropped and normalized before capture.

`flutter_capture_vision` answers both. It wraps Dynamsoft Capture Vision behind the same six-platform architecture, so one Dart call can run barcode, MRZ, and document detection — or any combination of them — on Android, iOS, web, Windows, Linux, and macOS.

{{< figure src="/images/capture-vision-example.jpg" alt="The flutter_capture_vision example app showing MRZ results" caption="The example app: MRZ recognized from a passport image and parsed into fields." >}}

## Why it exists

A barcode reader is one capability, not a platform. Passports, visas, and national ID cards carry a **machine-readable zone** — two lines of 44 characters (TD3), three 30-character lines (TD1), or two 36-character lines (TD2) — encoded with check digits. Turning that into a name, passport number, and date of birth is a parsing problem on top of OCR, not a barcode problem.

Separately, document capture needs **geometry**: where exactly the page is in the frame, so the app can draw an overlay, auto-crop, or send a rectified image downstream.

Dynamsoft Capture Vision unifies these capabilities — barcode reading, text recognition, MRZ parsing, document normalization — behind one router and one JSON template system. This package exposes that router to Dart without leaking the native API shape.

## Highlights

- **Three vision tasks, one request** — `VisionTask.barcode`, `VisionTask.mrz`, `VisionTask.documentDetection`; ask for any subset per frame.
- **MRZ done properly** — composed `rawText`, parsed `fields` (passport number, date of birth, nationality, …), `documentType` (`TD1`, `TD2`, `TD3`), plus location and confidence when the SDK reports them.
- **Document boundary detection** — the four corners of the page in source-image coordinates, ready for overlay drawing or a perspective crop.
- **Stable error model** — failures throw `CaptureVisionException(code, message)` with machine-readable codes; "found nothing" is an empty list, never `null`.
- **Custom templates** — `initSettings()` accepts a Dynamsoft Capture Vision template JSON when the built-in templates aren't enough, and `resetSettings()` restores the factory defaults.

## Install

```bash
flutter pub add flutter_capture_vision
```

Requirements: Android `minSdkVersion 21`, iOS 16+ (the MRZ models set the floor), and HTTPS or `localhost` on the web. The packaged bundles are Dynamsoft Capture Vision 3.6.x release builds for every platform.

## Quick start

```dart
import 'package:flutter_capture_vision/flutter_capture_vision.dart';

final vision = FlutterCaptureVision();
await vision.initialize(licenseKey: 'YOUR-LICENSE-KEY');

// Read a passport
final passport = await vision.captureFile(
  '/path/to/passport.jpg',
  const CaptureVisionRequest.forTasks({VisionTask.mrz}),
);
for (final mrz in passport.mrzResults) {
  print(mrz.documentType);           // MRTD_TD3_PASSPORT
  print(mrz.fields['passportNumber']);
}

// Find the document corners
final doc = await vision.captureFile(
  '/path/to/page.jpg',
  const CaptureVisionRequest.forTasks({VisionTask.documentDetection}),
);
for (final detection in doc.documentDetections) {
  print(detection.location.points);  // four corners, clockwise from top-left
}
```

Live frames work the same way with `captureBuffer()` and a `VisionImageBuffer` — the examples pair it with [flutter_lite_camera](/projects/flutter-lite-camera/).

## How it is built

Same federated pattern as the barcode plugin: a facade package, a platform interface that defines `VisionTask`, `CaptureVisionRequest`, and the result types, and one implementation package per platform. The native implementations wrap the platform's `CaptureVisionRouter` — C++ on the desktop, Java on Android, Swift on iOS, and a self-hosted JS/WASM bundle on the web — and each request is routed to the DCV template that implements the task (`ReadBarcodes_Default`, `ReadPassportAndId`, `DetectDocumentBoundaries_Default`).

The federated split is a hard requirement here: the MRZ models, template documents, parser resources, and native libraries together exceed pub.dev's **100 MB per-package cap**, so bundling everything into one package would make it unpublishable.
