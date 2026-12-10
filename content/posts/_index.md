---
title: "Posts"
description: "Engineering notes on cross-platform camera, barcode, MRZ, and document capture with Flutter and Python."
cover:
  image: "/images/capture-vision-example.jpg"
  alt: "The flutter_capture_vision example app showing MRZ results"
  relative: false
---

Long-form engineering notes behind the [projects](/projects/): how the plugins are architected, what each platform actually ships, and what broke along the way.

**Start here, in order:**

1. [How I Built flutter_barcode_sdk: One Flutter Codebase, Six Platforms](/posts/flutter-barcode-sdk-one-codebase-six-platforms/) — the architecture everything else reuses.
2. [From Barcodes to Passports: flutter_capture_vision and the Architecture Behind It](/posts/flutter-capture-vision-from-barcodes-to-passports/) — adding MRZ recognition and document detection to the same federation.
3. [Building flutter_lite_camera: One Camera API for Six Flutter Targets](/posts/flutter-lite-camera-one-camera-api-six-targets/) — the camera half of the pipeline.
4. [LiteCam for Python: Native Camera Capture on Windows, Linux, and macOS](/posts/litecam-python-camera-capture/) — the Python twin.

For runnable samples, most tutorials behind these packages live on [Dynamsoft CodePool](https://www.dynamsoft.com/codepool/).
