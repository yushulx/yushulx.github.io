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
---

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
