---
title: "Flutter Lite Camera"
date: 2026-12-10
description: "Lightweight camera preview and RGB888 frame capture on Android, iOS, web, Windows, Linux, and macOS."
tags: ["flutter", "camera", "dynamsoft"]
weight: 30
featured: true
project: flutter-lite-camera
github: "https://github.com/yushulx/flutter_lite_camera"
registry: "https://pub.dev/packages/flutter_lite_camera"
registryLabel: "pub.dev"
demo: "https://www.dynamsoft.com/codepool/demos/flutter-camera-barcode-scanner/"
license: "MIT"
platforms: ["Android", "iOS", "Web", "Windows", "Linux", "macOS"]
lastmod: 2026-12-11
cover:
  image: "/images/lite-camera-preview.jpg"
  alt: "Flutter lite camera preview app with barcode scanning"
  caption: "Preview and frame capture with the same Dart code on macOS; the captured frame feeds straight into a barcode reader."
  relative: false
faqs:
  - q: "Why use this instead of Flutter's official camera plugin?"
    a: "The official camera plugin has no Windows, Linux, or macOS implementation. flutter_lite_camera covers all six Flutter targets (Android, iOS, web, Windows, Linux, macOS) with one preview-and-frames API, and returns raw RGB888 frames for recognition SDKs."
  - q: "How do I install it and what does it require?"
    a: "Install with `flutter pub add flutter_lite_camera`. Requires Flutter 3.27+ (3.44+ with Swift Package Manager), Android CAMERA permission, NSCameraUsageDescription and camera entitlements on Apple platforms, and HTTPS or localhost on the web."
  - q: "Is the requested resolution guaranteed?"
    a: "No. Resolution is negotiated: the platform picks the closest supported size and getWidth()/getHeight() report the actual result. Request a high preset (1080p or above) for MRZ work."
  - q: "Does it recognize barcodes or MRZ itself?"
    a: "No. It only captures: open a camera, show a zero-copy preview, and captureFrame() hands back one RGB888 frame (plus getRotation()) to feed any decoder such as flutter_barcode_sdk or flutter_capture_vision."
---

{{< tldr >}}
A lightweight Flutter camera plugin for **Android, iOS, web, Windows, Linux, and macOS** — including the desktop targets Flutter's official camera plugin doesn't cover. It shows a zero-copy native preview and returns **RGB888 frames on demand** (`captureFrame()`), which is the input format barcode, MRZ, and capture-vision SDKs want. Install: `flutter pub add flutter_lite_camera`.
{{< /tldr >}}

**A camera plugin for the jobs Flutter's camera plugin doesn't cover: desktop and web, with raw RGB frames.** `flutter_lite_camera` opens a camera, shows a zero-copy preview, and hands you a single **RGB888** frame on demand — the exact input format that barcode, OCR, and capture-vision SDKs want.

{{< figure src="/images/lite-camera-preview.jpg" alt="Flutter lite camera preview app with barcode scanning" caption="Preview and frame capture with the same Dart code on macOS; the captured frame feeds straight into a barcode reader." >}}

It exists because the [flutter_barcode_sdk](/projects/flutter-barcode-sdk/) and [flutter_capture_vision](/projects/flutter-capture-vision/) plugins are deliberately **camera-agnostic**: they decode frames, they don't open cameras. On mobile that's fine — the official camera plugin works. On Windows, Linux, macOS, and the web, a lightweight, uniformly-behaving frame source is what was missing.

## Highlights

- **Six platforms** — Android, iOS, web, Windows, Linux, and macOS.
- **Zero-copy preview** — natively rendered video feed: `FlutterTexture` fed by BGRA buffers on iOS/macOS, an engine `SurfaceTexture` on Android, and an embedded `getUserMedia` video element on the web. No per-frame copies into Dart.
- **On-demand RGB888 frames** — `captureFrame()` returns a frame without disturbing the preview stream, so scanning never freezes the UI.
- **Resolution negotiation** — request a size or a preset (`low` … `ultraHigh`); the platform picks the closest supported one and `getWidth()` / `getHeight()` report the actual result. Important for MRZ, which needs a sharp 1080p feed.
- **Rotation help** — `getRotation()` returns the clockwise angle to apply to both preview and decoded coordinates, so overlays line up on phones held upright.

## Install

```bash
flutter pub add flutter_lite_camera
```

Requirements: Flutter 3.27+ (3.44+ if Swift Package Manager is enabled), `CAMERA` permission on Android, `NSCameraUsageDescription` plus camera entitlements on Apple platforms, and HTTPS or `localhost` on the web.

## Quick start

```dart
final camera = FlutterLiteCamera();

final devices = await camera.getDeviceList();
if (devices.isNotEmpty) {
  await camera.open(0);
  await camera.setResolutionPreset(ResolutionPreset.veryHigh); // 1920x1080

  final textureId = await camera.startPreview();
  // SizedBox(child: camera.buildPreview(textureId))

  final frame = await camera.captureFrame();
  final rgb = frame['data'] as Uint8List; // RGB888, width * height * 3 bytes
  final width = frame['width'] as int;
  final height = frame['height'] as int;

  await camera.stopPreview();
  await camera.release();
}
```

Feed that frame straight into a barcode reader:

```dart
final results = await reader.decodeImageBuffer(
  rgb, width, height, width * 3,
  ImagePixelFormat.IPF_RGB_888.index,
  await camera.getRotation(),
);
```
