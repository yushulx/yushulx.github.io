---
title: "How I Built flutter_barcode_sdk: One Flutter Codebase, Six Platforms"
date: 2026-12-08
summary: "The architecture behind a six-platform Flutter barcode plugin: federated packages, a MethodChannel contract, C++ desktop shims, and a self-hosted WASM build for the web."
description: "The architecture behind a six-platform Flutter barcode plugin: federated packages, a MethodChannel contract, C++ desktop shims, and a self-hosted WASM build for the web."
lastmod: 2026-12-11
tags: ["flutter", "barcode", "plugin", "dynamsoft"]
project: flutter-barcode-sdk
faqs:
  - q: "Which platforms does flutter_barcode_sdk support?"
    a: "Android, iOS, web, Windows, Linux, and macOS — behind one Dart API (`decodeFile()` / `decodeImageBuffer()`), with each platform's native Dynamsoft Barcode Reader SDK bound underneath."
  - q: "Does the plugin open the camera itself?"
    a: "No. It is camera-agnostic: it decodes image files and raw pixel buffers (bytes plus width, height, stride, pixel format, rotation), so it composes with any camera plugin — including flutter_lite_camera on the same six platforms."
  - q: "Do I need a Dynamsoft license?"
    a: "Yes. The plugin wraps the Dynamsoft Barcode Reader SDKs, so you call `setLicense()` with a license key; a 30-day trial is available from Dynamsoft."
  - q: "Why is the package split into eight pub packages?"
    a: "pub.dev caps a single package at 100 MB, and all six platforms' native libraries cannot fit in one. The facade endorses one implementation package per platform, so each stays publishable and releases independently."
  - q: "What causes macOS InitSettings error -10030?"
    a: "The Dynamsoft engine resolves its Templates/ and Models/ resource folders relative to its own location, and a Flutter plugin cannot copy them into the host app's bundle. The fix is a documented `post_install` snippet in the app's Podfile that adds a 'Copy Dynamsoft Resources' build phase — see the macOS package README."
cover:
  image: "/images/barcode-example.jpg"
  alt: "The flutter_barcode_sdk example app decoding barcodes from an image"
  caption: "The plugin's own example app: QR Code, Code 128, and EAN-13 decoded from an image file, with an annotation overlay."
  relative: false
---

{{< tldr >}}
`flutter_barcode_sdk` gives Flutter apps **one Dart API for 1D and 2D barcode recognition on Android, iOS, web, Windows, Linux, and macOS**. It is a federated plugin: each platform's native Dynamsoft Barcode Reader SDK sits behind a single `decodeFile()` / `decodeImageBuffer()` contract, the plugin itself opens no camera, and a Dynamsoft license key (trial available) is required.
{{< /tldr >}}

Flutter is a wonderful place to build a barcode scanner app — until you ship it to a desktop or a browser. The camera and scanning plugins that make mobile pleasant tend to stop at the mobile boundary: Android and iOS get first-class support, while Windows, Linux, macOS, and the web are left with partial implementations or nothing at all.

That gap is why I built **[flutter_barcode_sdk](https://github.com/yushulx/flutter_barcode_sdk)**. It gives Flutter developers a single Dart API for barcode recognition on **Android, iOS, web, Windows, Linux, and macOS**. This article is about how it is built — the package architecture, the platform bindings, and the decisions that made "one codebase, six platforms" survive contact with reality.

It was also the first package of a family. Once barcodes worked on six platforms, the next request was unavoidable: passports and document capture. That became [flutter_capture_vision](/posts/flutter-capture-vision-from-barcodes-to-passports/), built on the same architecture — but that is a story for the next article.

## What problem does one Flutter codebase have to solve?

A barcode scanner is a solved problem per platform. The trouble is that "per platform" is doing a lot of work in that sentence: each target ships its own scanning SDK, its own threading rules, its own permission model, and its own way of handing you a frame buffer.

The Flutter version of the problem is worse, because Flutter hides the platform — until a plugin doesn't. Then you are back in Kotlin, Swift, C++, and JavaScript, maintaining four or five code paths that must behave identically.

Dynamsoft publishes a Flutter edition of its Capture Vision SDK, but it targets Android and iOS. For the desktop and web targets — kiosks, POS systems, document intake desks, browser-based scanning portals — there was no official Flutter story. So the thesis for this package was simple: **bind each platform's native Dynamsoft Barcode Reader SDK, hide it behind one Dart API, and make every platform behave the same from the app's point of view.**

## What "one codebase" actually means

Here is what the app developer sees:

| Target | Same Dart API | Native engine underneath |
| --- | --- | --- |
| Android | ✅ | Dynamsoft Barcode Reader (Android) |
| iOS | ✅ | Dynamsoft Barcode Reader (iOS) |
| Web | ✅ | Dynamsoft Barcode Reader JS/WASM |
| Windows | ✅ | Dynamsoft Barcode Reader C++ (x64 DLLs) |
| Linux | ✅ | Dynamsoft Barcode Reader C++ (x64/ARM64 `.so`) |
| macOS | ✅ | Dynamsoft Barcode Reader C++ (universal2 dylibs) |

One `FlutterBarcodeSdk` instance, one `decodeImageBuffer()` call, six builds. The complexity doesn't disappear — it moves into the plugin, where it belongs, and gets paid for once instead of per app.

## The architecture: a federated plugin

The package is not one package. It is a monorepo of **eight pub packages**, following the same [federated-plugin pattern](https://docs.flutter.dev/packages-and-plugins/developing-packages#federated-plugins) Flutter uses for its own `camera` package:

| Package | Role |
| --- | --- |
| `flutter_barcode_sdk` | App-facing facade. The only dependency an app adds. |
| `flutter_barcode_sdk_platform_interface` | The contract: `BarcodeSdkPlatform`, `BarcodeResult`, `BarcodeFormat`, pixel formats, result conversion. |
| `flutter_barcode_sdk_android` | Android implementation (Java + Dynamsoft Android SDK). |
| `flutter_barcode_sdk_ios` | iOS implementation (Swift + Dynamsoft iOS framework). |
| `flutter_barcode_sdk_windows` | Windows implementation (C++ CMake plugin + Dynamsoft x64 DLLs). |
| `flutter_barcode_sdk_linux` | Linux implementation (C++ CMake plugin + Dynamsoft `.so`). |
| `flutter_barcode_sdk_macos` | macOS implementation (C++ plugin + universal2 dylibs). |
| `flutter_barcode_sdk_web` | Web implementation (Dart JS interop + self-hosted JS/WASM bundle). |

That shape is not architectural purism — it is forced by a hard platform limit: **pub.dev caps a single package at 100 MB.** Every platform's Dynamsoft libraries, resources, and templates are large, and combining them into one package blows straight through that ceiling — upload fails, and the package can never be published. Splitting the implementation per platform is the only way to ship native SDKs of this size at all.

The facade **endorses** the platform packages, so an app developer never lists them. The endorsement is declared in the facade's `pubspec.yaml`:

```yaml
flutter:
  plugin:
    platforms:
      android:
        default_package: flutter_barcode_sdk_android
      ios:
        default_package: flutter_barcode_sdk_ios
      windows:
        default_package: flutter_barcode_sdk_windows
      linux:
        default_package: flutter_barcode_sdk_linux
      macos:
        default_package: flutter_barcode_sdk_macos
      web:
        default_package: flutter_barcode_sdk_web
```

Why bother? Three concrete reasons:

1. **The 100 MB cap.** The Dynamsoft desktop SDKs are large; keeping each platform's binaries in its own package means each one gets pub.dev's full 100 MB per-package budget independently — a single combined package would be rejected outright.
2. **Independent release cadence.** A Linux linking fix can ship as `flutter_barcode_sdk_linux 1.0.3` without forcing a version bump of five other packages and the facade.
3. **Honest dependency graphs.** An app that targets only Windows and web never pulls Linux `.so` files into its build cache.

The repo uses a [pub workspace](https://dart.dev/tools/pub/workspaces), so `flutter pub get` at the repository root resolves every package against local siblings, and each package still ships its own example app for standalone testing.

## The Dart contract

Everything crosses the boundary through one abstract class. The default implementation sends method calls over a single `MethodChannel` named `flutter_barcode_sdk`:

```dart
class MethodChannelBarcodeSdk extends BarcodeSdkPlatform {
  static const MethodChannel _channel = MethodChannel('flutter_barcode_sdk');

  @override
  Future<int> setLicense(String license) async =>
      await _channel.invokeMethod('setLicense', {'license': license});

  @override
  Future<List<BarcodeResult>> decodeImageBuffer(
    Uint8List bytes, int width, int height,
    int stride, int format, int rotation,
  ) async {
    final ret = List<Map<dynamic, dynamic>>.from(
      await _channel.invokeMethod('decodeImageBuffer', {
        'bytes': bytes, 'width': width, 'height': height,
        'stride': stride, 'format': format, 'rotation': rotation,
      }),
    );
    return convertResults(ret);
  }
  // init, decodeFile, setBarcodeFormats, getParameters, setParameters …
}
```

Two details are worth calling out, because they are where most cross-platform plugins get sloppy:

**Frames are described, not just passed.** `decodeImageBuffer` doesn't take a magic blob. It takes the raw bytes *plus the geometry and pixel-format metadata*: `width`, `height`, `stride` (bytes per row, which is not always `width × bpp` for camera buffers), a pixel-format index matching the native SDK's `ImagePixelFormat` enum, and a rotation angle. With that contract, any camera plugin on any platform can feed the decoder — which is exactly how the examples work.

**Results are maps on the wire, typed objects in Dart.** Each platform serializes barcodes as a list of maps (format string, text, location quadrilateral, confidence, raw bytes); `convertResults()` maps them into `BarcodeResult` objects once, in the shared layer, so every platform returns identical types and identical nullability.

The web package breaks the pattern deliberately: instead of a `MethodChannel`, it overrides `BarcodeSdkPlatform.instance` with a **Dart-only implementation using JS interop**, calling the Dynamsoft JavaScript API directly. The WASM/JS/models bundle is self-hosted as package assets and loaded at runtime — no CDN `<script>` tag, which keeps web builds offline-capable and works under a strict CSP.

## The native side, per platform

The beauty of a federated plugin is that each shim is small, boring, and idiomatic:

**Android** is a Java plugin. `FlutterBarcodeSdkPlugin` registers the `flutter_barcode_sdk` channel; `BarcodeManager` owns a Dynamsoft `BarcodeReader` instance, applies the parameter JSON, decodes the incoming buffer, and returns the result maps. The Dynamsoft Android bundle comes in through Gradle, and the package requires `minSdkVersion 21`.

**iOS** is a Swift plugin that owns a `DynamsoftBarcodeReader` object and forwards the same six methods over `FlutterMethodChannel`. Camera permissions are the host app's job: `NSCameraUsageDescription` in `Info.plist`.

**Windows, Linux, and macOS** share a C++ implementation compiled as a standard Flutter desktop plugin with CMake. The package vendors the Dynamsoft headers and links the platform binaries — `DynamsoftBarcodeReaderx64.dll` and friends on Windows, `.so` files on Linux, universal2 dylibs via CocoaPods on macOS. The channel handler decodes the frame and builds the same result maps.

`macOS` deserves its own paragraph, because it teaches the lesson every desktop plugin eventually learns: **the SDK's data files are not code.** The Dynamsoft engine resolves `Templates/` and `Models/` relative to its own location. A Flutter plugin cannot copy those folders into the *host app's* bundle, so the macOS package documents a `post_install` snippet for the app's `Podfile` that adds a "Copy Dynamsoft Resources" build phase. Without it, the SDK fails with `InitSettings error -10030` — a failure mode we now call out in the README, because a silent failure at first launch is the worst kind of cross-platform bug.

**Web** is Dart JS interop end to end: the package ships the Dynamsoft capture-vision bundle as assets, awaits its initialization, and calls `decode()` with the frame's `ImageData`. The only web requirement is serving over HTTPS or `localhost`, because the WASM module needs a secure context.

## How do you feed camera frames into the decoder?

The plugin deliberately does **not** open cameras. It decodes *files* and *buffers*. That decision has a big consequence: the plugin composes with whatever camera implementation your app already uses — including Flutter's mobile `camera` plugin, and including my own [flutter_lite_camera](/projects/flutter-lite-camera/), which provides preview and RGB888 frame capture on the same six platforms.

The scanning loop is then the same everywhere:

```dart
final camera = FlutterLiteCamera();
await camera.open(0);
await camera.setResolutionPreset(ResolutionPreset.veryHigh);

final textureId = await camera.startPreview();
// camera.buildPreview(textureId) renders the preview

final reader = FlutterBarcodeSdk();
await reader.setLicense('YOUR-LICENSE-KEY');
await reader.init();
await reader.setBarcodeFormats(
  BarcodeFormat.QR_CODE | BarcodeFormat.CODE_128 | BarcodeFormat.EAN_13,
);

final frame = await camera.captureFrame();          // RGB888 bytes
final rotation = await camera.getRotation();        // 0/90/180/270

final results = await reader.decodeImageBuffer(
  frame['data'], frame['width'], frame['height'],
  frame['width'] * 3,                               // stride
  ImagePixelFormat.IPF_RGB_888.index,
  rotation,
);
```

That is the whole integration. No platform branching, no conditional imports, no different build steps — the same code runs on a Windows kiosk, an Android tablet, and a Chrome tab.

## Which barcode symbologies are supported?

The plugin exposes the full Dynamsoft Barcode Reader symbology set:

| Category | Symbologies |
| --- | --- |
| 2D | QR Code (incl. Micro QR), Data Matrix, PDF417 (incl. Micro PDF417), Aztec, MaxiCode, DotCode |
| Linear | Code 39/93/128/11/32, Codabar, Interleaved 2 of 5, Industrial 2 of 5, Matrix 2 of 5, EAN-8/13, UPC-A/E, MSI, Telepen |
| GS1 DataBar | Omnidirectional, Truncated, Stacked, Stacked Omnidirectional, Expanded, Expanded Stacked, Limited |
| Postal | USPS Intelligent Mail, Postnet, Planet, Australian Post, Royal Mail, KIX |
| Other | Patch Code, GS1 Composite, Pharmacode, non-standard barcodes |

Format selection is a bitmask (`setBarcodeFormats(...)`), so narrowing the search space is a one-line performance win on mobile.

## Tuning without forking

`init()` doesn't just allocate the reader — it applies a **default parameter template** tuned for mixed real-world scanning: multiple decoders, moderate deblur, and region-of-interest hints that suit camera frames. The full Dynamsoft parameter tree stays available:

```dart
final params = await reader.getParameters();
// tweak JSON: binarization mode, deblur level, expected density…
await reader.setParameters(modifiedJson);
```

That JSON-parameter boundary is the most useful design decision in the whole package. It means new detection tuning gets exposed to Flutter apps without any Dart API churn — the native SDK evolves, the plugin's surface doesn't.

## What shipping taught me

- **Federate from day one.** Splitting the plugin early felt like overkill for a personal project; it turned out to be the difference between "release when any platform changes" and "commit to six platforms at once".
- **Keep the decoder camera-agnostic.** Refusing to own camera code kept the plugin small and made it compose with the whole Flutter camera ecosystem — including the plugin I later wrote myself.
- **Binary size is a product constraint.** Desktop SDK binaries are big. Per-platform packages plus a CI size guard keep every publish inside pub.dev's limits.
- **Document the packaging traps.** The macOS resource copy is the kind of detail no API docs will save you from. A README section that says "you will hit error -10030, here is the fix" is worth more than another method.

## Where it goes next

Barcodes were only the beginning. The same architecture now powers **[flutter_capture_vision](/projects/flutter-capture-vision/)** — one Dart API over the Dynamsoft Capture Vision router that adds **MRZ recognition for passports and ID cards** and **document boundary detection** on the same six platforms. If you want to see how a federated plugin grows a second capability without forking the design, that is the next article:

- [From barcodes to passports: flutter_capture_vision and the architecture behind it](/posts/flutter-capture-vision-from-barcodes-to-passports/)
