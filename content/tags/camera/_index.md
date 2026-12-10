---
title: "Camera"
description: "Camera preview and RGB888 frame capture APIs for Flutter (six platforms) and Python (Windows/Linux/macOS), built to feed recognition SDKs."
---

The camera packages on this site share one contract: **show a preview, hand back one RGB frame on demand**. Frames come back as plain RGB888 bytes plus geometry and rotation, so any decoder — barcode, MRZ, document, or OpenCV — can consume them without the camera layer knowing anything about recognition.

**Start here:**

- [Flutter Lite Camera](/projects/flutter-lite-camera/) — zero-copy texture preview and `captureFrame()` on six Flutter targets
- [LiteCam for Python](/projects/python-lite-camera/) — DirectShow/V4L2/AVFoundation capture behind one Python API
- [Building flutter_lite_camera](/posts/flutter-lite-camera-one-camera-api-six-targets/) — texture handoff, rotation, and resolution negotiation
- [LiteCam for Python](/posts/litecam-python-camera-capture/) — frame format and the OpenCV handoff

Related topics: [Flutter](/tags/flutter/), [Python](/tags/python/), [Barcode](/tags/barcode/).
