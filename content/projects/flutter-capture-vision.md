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
install: "flutter pub add flutter_capture_vision"
platforms: ["Android", "iOS", "Web", "Windows", "Linux", "macOS"]
lastmod: 2026-12-11
cover:
  image: "/images/capture-vision-example.jpg"
  alt: "The flutter_capture_vision example app showing MRZ results"
  caption: "The example app: MRZ recognized from a passport image and parsed into fields."
  relative: false
faqs:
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

`flutter_capture_vision` wraps Dynamsoft Capture Vision behind one Dart API: one request runs any subset of the barcode, MRZ, and document detection tasks. Sibling package: [flutter_barcode_sdk](/projects/flutter-barcode-sdk/) for barcode-only apps.

{{< figure src="/images/capture-vision-example.jpg" alt="The flutter_capture_vision example app showing MRZ results" caption="The example app: MRZ recognized from a passport image and parsed into fields." >}}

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

