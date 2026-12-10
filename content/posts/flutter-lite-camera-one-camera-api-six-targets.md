---
title: "Building flutter_lite_camera: One Camera API for Six Flutter Targets"
date: 2026-12-09
summary: "How a lightweight camera plugin renders zero-copy previews on desktop, mobile, and web — and returns RGB888 frames on demand for any recognition SDK."
description: "How a lightweight camera plugin renders zero-copy previews on desktop, mobile, and web — and returns RGB888 frames on demand for any recognition SDK."
lastmod: 2026-12-11
tags: ["flutter", "camera", "plugin", "dynamsoft"]
project: flutter-lite-camera
faqs:
  - q: "Does flutter_lite_camera work where Flutter's official camera plugin does not?"
    a: "Yes. The official camera plugin covers Android, iOS, and the web; this plugin adds Windows, Linux, and macOS behind the same API, so one camera code path runs on all six Flutter targets."
  - q: "How does the preview avoid copying frames through Dart?"
    a: "Each platform registers a native texture (Media Foundation, V4L2, AVFoundation, Camera2, or a getUserMedia video element) that Flutter's compositor samples directly. Dart only sees a texture id; captureFrame() copies exactly one RGB888 frame on demand."
  - q: "Is the requested resolution guaranteed?"
    a: "No — setResolution()/setResolutionPreset() is a request. The platform picks the closest supported size, and getWidth()/getHeight() report the actual negotiated size. Request at least 1080p for MRZ recognition."
  - q: "What permissions do I need per platform?"
    a: "Android: CAMERA permission in AndroidManifest.xml (runtime request is automatic). iOS: NSCameraUsageDescription in Info.plist. macOS: com.apple.security.device.camera entitlement. Web: HTTPS or localhost. Windows/Linux: nothing beyond the desktop toolchain."
  - q: "Which recognition SDKs can consume its frames?"
    a: "Any decoder that accepts an RGB888 buffer plus geometry and rotation — flutter_barcode_sdk, flutter_capture_vision, or a custom OpenCV pipeline via FFI."
cover:
  image: "/images/lite-camera-preview.jpg"
  alt: "flutter_lite_camera preview app capturing frames for barcode decoding"
  caption: "The plugin's example app: native preview on macOS, frames captured on demand for the barcode reader."
  relative: false
---

{{< tldr >}}
`flutter_lite_camera` is a lightweight Flutter camera plugin for **all six targets** — Android, iOS, web, Windows, Linux, and macOS — including the desktop platforms Flutter's official [camera plugin](https://pub.dev/packages/camera) does not cover. It renders a zero-copy native-texture preview and returns single **RGB888 frames** on demand (`captureFrame()`), ready to feed a barcode, MRZ, or OpenCV pipeline.
{{< /tldr >}}

Flutter's official camera plugin is excellent — on Android, iOS, and the web. On Windows, Linux, and macOS it has never shipped a camera implementation, which means a scanner app that has to run on all six Flutter targets cannot be built on the official plugin alone.

That gap is why I wrote **[flutter_lite_camera](https://github.com/yushulx/flutter_lite_camera)**: a camera plugin built around the two jobs a recognition app actually has — show a live preview, and hand the recognition SDK a clean RGB frame when it asks for one. It is deliberately not a camera *app* plugin: no filters, no gallery, no capture modes. Just preview and frames.

## How does preview avoid copying frames through Dart?

The API is small, and the split between the two jobs is the whole design:

| Method | What it does |
| --- | --- |
| `getDeviceList()` | Lists the cameras the platform exposes |
| `open(index)` | Opens a device |
| `startPreview()` | Starts the stream and returns a texture id |
| `buildPreview(textureId)` | Returns the preview widget for the platform |
| `captureFrame()` | Returns one RGB888 frame — without disturbing the preview |
| `setResolution(w, h)` / `setResolutionPreset(preset)` | Requests a size; the platform negotiates the closest supported one |
| `getWidth()` / `getHeight()` | The actual negotiated size |
| `getRotation()` | Clockwise angle (0/90/180/270) to display correctly |
| `stopPreview()` / `release()` | Stops the stream / frees the camera |

The important part is that **the preview never travels through Dart**. A camera frame is megabytes of pixels; copying sixty of them per second over a `MethodChannel` to paint a widget would waste both sides of the bridge. Instead, the plugin registers a native texture, and Flutter's compositor samples that texture directly — the capture thread writes into a buffer the engine reads, and a frame-available notification triggers a re-composite. Dart only ever sees an integer texture id.

`captureFrame()` is a separate path by design: it copies exactly one frame into `Uint8List` when the app asks for it, which is what the barcode and capture-vision plugins consume. The preview is unaffected, so a scan loop never freezes the UI.

## Five native backends, one contract

Each platform implements the same contract with tools that make sense there:

| Platform | Preview mechanism | Frame source |
| --- | --- | --- |
| Windows | Media Foundation capture; `flutter::PixelBufferTexture` wrapped in a texture handler | RGBA8888 frame copied on demand |
| Linux | V4L2 capture into the same pixel-buffer texture pattern | RGB frame copied on demand |
| macOS | AVFoundation BGRA buffers to `FlutterTexture` | Latest BGRA pixel buffer |
| iOS | AVFoundation BGRA buffers to `FlutterTexture`; `AVCaptureDevice.requestAccess` for permission | Latest BGRA pixel buffer |
| Android | Camera2 to `SurfaceTexture`; GPU-side rendering into the engine's texture | Latest `YUV_420_888` frame, converted to RGB888 |
| Web | `getUserMedia` video element embedded as a platform view | Snapshot drawn through an `ImageData` pass |

Two details worth calling out, because they are where a camera plugin lives or dies:

**Buffer lifetimes.** On the desktop the capture thread pushes RGBA into a buffer and the raster thread pulls it through the pixel-buffer callback. The buffer mutex is handed to Flutter through the release callback, so the source buffer stays valid until the rasterizer is finished with it. Get that wrong and you get torn frames or a crash under load — not a rendering bug you can see in a screenshot.

**Rotation is platform-specific, and it is real.** Desktop cameras expose frames in window orientation, so desktop backends report `0`. Phones do not: the capture pipeline hands you landscape frames from a portrait device, so `getRotation()` returns 90 on iOS in portrait. The plugin exposes the angle rather than silently fixing it, because both the preview widget and the decoded barcode coordinates must be rotated by the same value — that is what keeps an annotation overlay aligned with the code it drew.

## What resolution do you actually get?

`setResolution()` is a request, not a command. Camera hardware supports a discrete set of formats, and demanding an unsupported 1280×720 would fail on half the devices in the field. The plugin queries the platform and picks the closest supported size; `getWidth()` / `getHeight()` report the actual result.

That contract matters more than it looks. Barcode scanning is fine at 640×480 — it is fast and there is plenty of code density. MRZ recognition is not: the machine-readable zone is tiny, and the letter height in a 640×480 frame is a few pixels. For MRZ work you request at least 1080p:

```dart
await camera.setResolutionPreset(ResolutionPreset.veryHigh); // 1920x1080
final width = await camera.getWidth();   // actual negotiated size
final height = await camera.getHeight();
```

Then the frame you capture is the frame the MRZ parser sees — no silent downscaling in between.

## Quick start

```dart
final camera = FlutterLiteCamera();

final devices = await camera.getDeviceList();
if (devices.isNotEmpty) {
  await camera.open(0);
  await camera.setResolutionPreset(ResolutionPreset.veryHigh);

  final textureId = await camera.startPreview();
  // SizedBox(child: camera.buildPreview(textureId))

  final frame = await camera.captureFrame();
  final rgb = frame['data'] as Uint8List; // RGB888, width * height * 3 bytes
  final w = frame['width'] as int;
  final h = frame['height'] as int;

  await camera.stopPreview();
  await camera.release();
}
```

## How do you feed frames into a recognition SDK?

The plugin's reason to exist is this loop — preview on screen, frames into a decoder:

```dart
final results = await reader.decodeImageBuffer(
  rgb, w, h, w * 3,                        // bytes, width, height, stride
  ImagePixelFormat.IPF_RGB_888.index,
  await camera.getRotation(),
);
```

Because the plugin returns plain RGB888 and takes an explicit rotation, it works with any decoder — [flutter_barcode_sdk](/posts/flutter-barcode-sdk-one-codebase-six-platforms/), [flutter_capture_vision](/projects/flutter-capture-vision/), or a custom OpenCV pipeline through FFI. The camera stays a camera; recognition stays recognition.

## Platform notes

| Platform | You need to configure |
| --- | --- |
| Android | `CAMERA` permission in `AndroidManifest.xml` (runtime request is automatic) |
| iOS | `NSCameraUsageDescription` in `Info.plist` |
| macOS | `com.apple.security.device.camera` entitlement |
| Web | HTTPS or `localhost` — `getUserMedia` refuses insecure origins |
| Windows / Linux | Nothing beyond the normal Flutter desktop toolchain |

## What the design taught me

- **Keep the hot path out of Dart.** The texture handoff looks like more native code up front, but it is the difference between a 60 fps preview and a slideshow.
- **Expose rotation instead of hiding it.** Silent rotation fixes the preview and breaks the overlay; a returned angle keeps both consistent.
- **Negotiate sizes.** "Closest supported" turns a class of device-specific failures into a default-supported behavior.
- **A narrow camera API ages well.** No filters, no capture modes, no gallery — just preview and frames, which is exactly what recognition apps need on all six targets.
