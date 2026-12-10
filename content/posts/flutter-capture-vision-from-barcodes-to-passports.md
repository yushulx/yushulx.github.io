---
title: "From Barcodes to Passports: flutter_capture_vision and the Architecture Behind It"
date: 2026-12-10
summary: "How the six-platform barcode plugin grew MRZ recognition and document detection: one Capture Vision router, three tasks, and the same federated Flutter architecture."
description: "How the six-platform barcode plugin grew MRZ recognition and document detection: one Capture Vision router, three tasks, and the same federated Flutter architecture."
lastmod: 2026-12-11
tags: ["flutter", "mrz", "document", "barcode", "dynamsoft"]
project: flutter-capture-vision
faqs:
  - q: "Should I use flutter_capture_vision or flutter_barcode_sdk?"
    a: "Use flutter_barcode_sdk for barcode scanning only (smallest bundle). Use flutter_capture_vision when you also need passport/ID MRZ recognition or document boundary detection. They are siblings on the same six platforms, not alternatives."
  - q: "Which MRZ formats are supported?"
    a: "TD3 passports (two lines of 44 characters), TD1 ID cards (three lines of 30), and TD2 (two lines of 36). Fields such as document number and date of birth come back parsed, with check digits validated by the parser."
  - q: "What camera resolution do I need for MRZ?"
    a: "At least 1080p. A 640x480 feed is not enough because MRZ characters are only a few pixels tall at that size. Request the highest preset and verify the negotiated size with getWidth()/getHeight()."
  - q: "What are the platform requirements?"
    a: "iOS 16+ (the MRZ models set the floor) and Android minSdkVersion 21. On the web, serve over HTTPS or localhost because the self-hosted WASM bundle needs a secure context."
  - q: "Do I need a Dynamsoft license?"
    a: "Yes. Initialization takes a license key (`initialize(licenseKey: ...)`); a trial is available from Dynamsoft."
cover:
  image: "/images/capture-vision-example.jpg"
  alt: "The flutter_capture_vision example app showing MRZ results"
  caption: "The plugin's own example app: MRZ recognized from a passport image and parsed into fields."
  relative: false
---

{{< tldr >}}
`flutter_capture_vision` extends the six-platform barcode plugin with two more capabilities — **MRZ recognition for passports and ID cards** and **document boundary detection** — behind one Dart API on Android, iOS, web, Windows, Linux, and macOS. One Dynamsoft Capture Vision router runs whichever tasks the request asks for (`VisionTask.barcode`, `.mrz`, `.documentDetection`); a Dynamsoft license key is required, and MRZ needs at least a 1080p camera feed.
{{< /tldr >}}

[flutter_barcode_sdk](/posts/flutter-barcode-sdk-one-codebase-six-platforms/) proved a pattern: bind each platform's native Dynamsoft engine, hide it behind one Dart API, ship it as a federated plugin, and a Flutter app gets barcode scanning on Android, iOS, web, Windows, Linux, and macOS without writing a single line of platform code.

It also attracted requests the barcode plugin could not answer. Two kept repeating:

1. **Passports and ID cards.** Scan the MRZ, hand the app structured fields — name, passport number, date of birth — with the check digits already validated.
2. **Document boundaries.** Find the page in the frame and report its four corners, so the app can draw a capture overlay, auto-crop, or rectify the image before processing.

Neither is a barcode problem. Both come from the same family of "capture" capabilities, and that's exactly what **Dynamsoft Capture Vision** (DCV) is: one router that dispatches an image to whichever capability the template asks for — barcode reading, text recognition, MRZ parsing, document normalization.

So I built **[flutter_capture_vision](https://github.com/yushulx/flutter_capture_vision)**. This article is about its architecture, the three tasks it exposes, and the parts of DCV that make "one image, several recognizers" work without turning the Dart API into a native object model.

## How does one router run three tasks?

DCV's central abstraction is the **capture-vision router**: you hand it an image and a template name; the template declares which capabilities run, in what order, with what parameters. The plugin's `VisionTask` enum maps each built-in capability to its factory template:

| Task | Default DCV template | What the app gets |
| --- | --- | --- |
| `VisionTask.barcode` | `ReadBarcodes_Default` | `result.barcodes` — symbology, text, corners, confidence |
| `VisionTask.mrz` | `ReadPassportAndId` | `result.mrzResults` — composed text, parsed fields, document type |
| `VisionTask.documentDetection` | `DetectDocumentBoundaries_Default` | `result.documentDetections` — four corners, confidence |

A request is a **set** of tasks, so one frame can produce all three results at once:

```dart
final vision = FlutterCaptureVision();
await vision.initialize(licenseKey: 'YOUR-LICENSE-KEY');

final result = await vision.captureBuffer(
  VisionImageBuffer(
    bytes: rgb, width: width, height: height, stride: width * 3,
    pixelFormat: VisionPixelFormat.rgb888,
    rotation: VisionRotation.degrees0,
  ),
  const CaptureVisionRequest.forTasks({
    VisionTask.barcode,
    VisionTask.mrz,
    VisionTask.documentDetection,
  }),
);

for (final barcode in result.barcodes) print(barcode.text);
for (final mrz in result.mrzResults) print(mrz.fields['passportNumber']);
for (final doc in result.documentDetections) print(doc.location.points);
```

That is the entire live-scanning surface: buffer in, typed results out. The lists are never `null` — "nothing found" is an empty list, and a genuine failure throws `CaptureVisionException(code, message)` with a stable machine-readable code.

## The architecture: same federation, second capability

The package reuses the exact plugin shape of its predecessor — a facade, a platform interface, and one implementation package per platform:

| Layer | Package | Responsibility |
| --- | --- | --- |
| Facade | `flutter_capture_vision` | `FlutterCaptureVision` class, `initialize`, `captureFile`, `captureBuffer`, settings |
| Contract | `flutter_capture_vision_platform_interface` | `VisionTask`, `CaptureVisionRequest`, `VisionImageBuffer`, result types, exceptions |
| Android | `flutter_capture_vision_android` | Java plugin over the Dynamsoft MRZ Scanner bundle |
| iOS | `flutter_capture_vision_ios` | Swift plugin over `DynamsoftMRZScannerBundle` |
| Windows / Linux / macOS | `flutter_capture_vision_{windows,linux,macos}` | C++ CMake plugin linking the DCV desktop bundle |
| Web | `flutter_capture_vision_web` | Dart JS interop over a self-hosted DCV WASM bundle |

The design difference from the barcode plugin sits in the **contract**, not the plumbing. Instead of an enum of barcode formats, the platform interface defines a request type with two shapes:

```dart
sealed class CaptureVisionRequest {
  factory CaptureVisionRequest.forTasks(Iterable<VisionTask> tasks);
  factory CaptureVisionRequest.namedTemplate(String templateName);
}
```

`forTasks` is the friendly path: the plugin resolves each task to its factory-default template. `namedTemplate` is the escape hatch: the exact, case-sensitive DCV template name goes through to the router unchanged. That single design choice is what lets advanced users ship custom DCV template JSON — with custom capacity pools, custom barcode formats, custom MRZ validation — through a settings call, without the plugin ever knowing the template's contents:

```dart
// Replace the built-in templates with a custom DCV template document
final templates = await vision.initSettings(customTemplateJson); // parsed names
final result   = await vision.captureFile(
  path,
  CaptureVisionRequest.namedTemplate(templates.first.name),
);
await vision.resetSettings(); // back to factory defaults
```

The native implementations are thin by design. On the desktop, a C++ `VisionRouter` class wraps `CCaptureVisionRouter` and the modules the tasks need — `DynamsoftCodeParser` for MRZ field parsing, `DynamsoftDocumentNormalizer` for boundaries, `DynamsoftLabelRecognizer` for text. It converts DCV result structs into plain C++ structs (`VisionBarcode`, `VisionMrz`, `VisionDocumentDetection`), throws a `VisionError` carrying the native error code, and is mutex-protected because Flutter can dispatch channel calls from more than one native thread. The platform shim then turns `VisionError` into a `PlatformException` — preserving the native code that Dart sees as `CaptureVisionException.code`.

On Android and iOS the same job is done in Java and Swift. On the web, the package initializes the self-hosted `dynamsoft-capture-vision-bundle` WASM build and calls the JS API through interop, shipping an MRZ template document alongside it.

## Why is MRZ more than OCR?

A machine-readable zone is a fixed-width block of OCR-B text at the bottom of a passport or ID:

- **TD3** (passports): two lines of 44 characters.
- **TD1** (ID cards): three lines of 30 characters.
- **TD2**: two lines of 36 characters.

The characters carry more than a name. Date-of-birth, expiry, and document-number fields are followed by **check digits** computed from the preceding characters, so a correct read is arithmetically verifiable. That's why "recognize and parse" is the right division of labor: the SDK recognizes the text and parses the fields, and an MRZ result that parses cleanly is dramatically more trustworthy than free-form OCR of the same document.

The plugin surfaces all of it:

```dart
final result = await vision.captureFile(
  '/path/to/passport.jpg',
  const CaptureVisionRequest.forTasks({VisionTask.mrz}),
);

for (final mrz in result.mrzResults) {
  print(mrz.documentType);              // e.g. MRTD_TD3_PASSPORT
  print(mrz.rawText);                   // the two 44-character lines
  print(mrz.fields['passportNumber']);
  print(mrz.fields['dateOfBirth']);
  print(mrz.confidence);                // 0..1 when the SDK reports one
}
```

{{< figure src="/images/mrz-sample.jpg" alt="Passport image with two machine-readable-zone lines at the bottom" caption="The sample passport image shipped with the example app — the two 44-character MRZ lines sit at the bottom of the page." >}}

Two practical notes, both learned the hard way:

**Resolution matters more than anything else.** MRZ characters are small. A 640×480 camera feed is not enough — request at least 1080p. `flutter_lite_camera`'s `setResolutionPreset(ResolutionPreset.veryHigh)` plus `getWidth()`/`getHeight()` gives you the actual negotiated size, which is the number you should trust.

**Location is optional for MRZ.** DCV can return parsed fields without a single quadrilateral for the composed item — the parser works on structured fields, not on one bounding box. The result type reflects that honestly: `MrzResult.location` is nullable, unlike barcode and document results.

## Document boundaries: the four corners that unlock everything else

Document detection answers one question: *where is the page?* The result is a quadrilateral in source-image coordinates, ordered clockwise from the top-left corner:

```dart
final result = await vision.captureFile(
  '/path/to/desk-photo.jpg',
  const CaptureVisionRequest.forTasks({VisionTask.documentDetection}),
);

for (final doc in result.documentDetections) {
  final corners = doc.location.points; // 4 × (x, y) in source pixels
  // draw a capture overlay, or crop/rectify with the corners
}
```

This is the geometric foundation for a document scanner: draw the overlay during live capture, then use the same four points with a perspective transform to produce a rectified page image. The corners come back in the source image's coordinate system, so with the preview rotation applied consistently (the same rotation value you pass into `VisionImageBuffer`), the overlay lines up with what the user sees.

## What does each platform package actually ship?

Because the plugin vendors real SDK binaries, version alignment is a design constraint, not a detail. And the same 100 MB pub.dev ceiling that shaped the barcode plugin shapes this one too: the MRZ neural models, template documents, parser resources, and five native SDK builds cannot fit in a single package, so every platform ships as its own package and each gets the full per-package budget.

| Platform | Bundled SDK | Version |
| --- | --- | --- |
| Android | `com.dynamsoft:mrzscannerbundle` | 3.6.2000 |
| iOS | `DynamsoftMRZScannerBundle` | 3.6.2000 |
| Web | `dynamsoft-capture-vision-bundle` (WASM, self-hosted) | 3.6.3200 |
| Windows | DCV desktop bundle (x64 DLLs) | 3.6.5000 |
| macOS | DCV desktop bundle (universal2 dylibs) | 3.6.5000 |
| Linux | DCV desktop bundle (x64 + ARM64 `.so`) | 3.6.5000 |

The mobile bundles are the interesting ones: the MRZ Scanner bundle is a **superset** of the Capture Vision bundle. It ships the MRZ neural models and the MRZ template document on top of the barcode/document capabilities — without those models, the `ReadPassportAndId` template returns nothing at all. The desktop and web packages vendor the same templates, models, and parser resources inside the package, so there's no separate download, no CDN script, and no missing-resource surprise in production.

That last sentence is also a warning: **bumping an SDK version means replacing binaries and the resource set together.** The desktop packages resolve `Templates`, `Models`, and `ParserResources` relative to the libraries, so a mixed set fails at runtime rather than at build time. The release checklist treats them as one unit.

Two platform floors follow from the models: **iOS 16+** (Core ML models used by the MRZ bundle) and **Android `minSdkVersion 21`**. On the web, serve over HTTPS or `localhost` — WASM needs a secure context.

## The same architecture, a second time

What surprised me is how little of the barcode plugin's code had to change to support a fundamentally different capability. The federation layout, the facade, the platform shims, the result serialization, the error model — all of it carried over. The work concentrated in two places:

1. **The contract.** A sealed request type plus a typed result envelope (`barcodes`, `mrzResults`, `documentDetections`) replaced "a list of barcode maps".
2. **The native router.** Each platform's shim grew from "decode one image" to "route one image through the requested tasks" — which is exactly what `CaptureVisionRouter` was built to do.

That's the argument for investing in the plugin boundary early: the second capability was an extension, not a rewrite.

## Which plugin should you use?

They are siblings, not alternatives — both are maintained and both share the six-platform architecture:

| Your app needs | Use |
| --- | --- |
| Barcode scanning only, smallest bundle | [flutter_barcode_sdk](/projects/flutter-barcode-sdk/) |
| Barcodes **and** passports/IDs **and** document detection | [flutter_capture_vision](/projects/flutter-capture-vision/) |
| A camera preview + frame source on the same six platforms | [flutter_lite_camera](/projects/flutter-lite-camera/) |
| Android/iOS only, and you want Dynamsoft's official mobile edition | [`dynamsoft_capture_vision_flutter`](https://pub.dev/packages/dynamsoft_capture_vision_flutter) |

Both plugins are camera-agnostic: feed them a file path or a raw RGB buffer and they behave the same. The examples pair them with the lite camera on all six targets, which is also the shortest path to a working demo.
