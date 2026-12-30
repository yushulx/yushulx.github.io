---
title: "Projects"
description: "Open-source barcode generation, camera, and capture-vision packages for Rust, Flutter, and Python."
cover:
  image: "/images/barcode-example.jpg"
  alt: "The flutter_barcode_sdk example app decoding barcodes from an image"
  relative: false
---

Open-source packages behind the tutorials: barcode generation, camera capture, barcode decoding, MRZ recognition, and document detection for Rust, Flutter, and Python.

## Which project should you use?

| Your app needs | Use | Platforms | Install |
| --- | --- | --- | --- |
| Generate barcodes, QR codes, payloads, or test datasets | [SymbolGen](/projects/symbolgen/) | Windows, Linux, macOS, Android, iOS, Web (WASM) | Prebuilt SDK archives on GitHub Releases |
| Barcode/QR scanning only, smallest bundle | [Flutter Barcode SDK](/projects/flutter-barcode-sdk/) | Android, iOS, web, Windows, Linux, macOS | `flutter pub add flutter_barcode_sdk` |
| Barcodes **and** passport/ID MRZ **and** document corners | [Flutter Capture Vision](/projects/flutter-capture-vision/) | Android, iOS, web, Windows, Linux, macOS | `flutter pub add flutter_capture_vision` |
| Camera preview + RGB888 frames to feed any decoder | [Flutter Lite Camera](/projects/flutter-lite-camera/) | Android, iOS, web, Windows, Linux, macOS | `flutter pub add flutter_lite_camera` |
| Raw camera frames in a Python pipeline | [LiteCam for Python](/projects/python-lite-camera/) | Windows, Linux, macOS | `pip install lite-camera` |

The two Flutter recognition packages wrap Dynamsoft SDKs and need a Dynamsoft license key (a trial is available); the camera packages only capture frames and do no recognition themselves. SymbolGen sits on the other side of the pipeline: it is pure Rust, needs no license key, and generates the symbols, payloads, and test datasets the recognition packages read. Everything here is a small, composable building block — generate with SymbolGen, capture with a lite camera, decode with a recognition SDK.
