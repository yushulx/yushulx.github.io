---
title: "LiteCam for Python"
date: 2026-12-10
description: "A lightweight CPython extension for capturing RGB frames from cameras on Windows, Linux, and macOS."
tags: ["python", "camera", "opencv"]
weight: 40
featured: true
project: python-lite-camera
github: "https://github.com/yushulx/python-lite-camera"
registry: "https://pypi.org/project/lite-camera/"
registryLabel: "PyPI"
license: "MIT"
platforms: ["Windows", "Linux", "macOS"]
lastmod: 2026-12-11
cover:
  image: "/images/litecam-pipeline.png"
  alt: "LiteCam pipeline: native capture backends feeding PyCamera.captureFrame() and PyWindow"
  caption: "One frame API, three native backends, any consumer — OpenCV, a barcode SDK, or the built-in preview window."
  relative: false
faqs:
  - q: "How do I install LiteCam for Python?"
    a: "pip install lite-camera (PyPI). It is a CPython extension over a C++ capture library; no OpenCV installation is required for capture."
  - q: "Which platforms and camera backends are supported?"
    a: "Windows via DirectShow, Linux via V4L2, and macOS via AVFoundation — all behind the same PyCamera API (open, getDeviceList, setResolution, captureFrame, getWidth/getHeight, release)."
  - q: "What does captureFrame() return?"
    a: "A (width, height, size, data) tuple: data is row-major RGB888 bytes ready for OpenCV (wrap with numpy and convert RGB to BGR) or for a barcode, OCR, or capture-vision SDK. The built-in PyWindow shows frames live and can draw contours and text."
  - q: "When should I use LiteCam instead of OpenCV VideoCapture?"
    a: "When you need raw RGB frames for a recognition pipeline with a thin capture layer that behaves the same on Windows, Linux, and macOS, without pulling OpenCV in just for capture. The two compose: LiteCam captures, OpenCV processes."
---

{{< tldr >}}
`lite-camera` is a small CPython extension for grabbing **RGB frames from a camera on Windows, Linux, and macOS** (DirectShow / V4L2 / AVFoundation) behind one API — no OpenCV installation required. `captureFrame()` returns raw RGB888 bytes for OpenCV or any recognition SDK, and a built-in preview window (`PyWindow`) shows frames live. Install: `pip install lite-camera`.
{{< /tldr >}}

**`lite-camera` is a small CPython extension for grabbing RGB frames from a camera and putting them on screen — on Windows (DirectShow), Linux (V4L2), and macOS (AVFoundation).** No OpenCV installation required, no global dependency tree; `captureFrame()` returns the pixel buffer and you take it from there.

It is the Python twin of [flutter_lite_camera](/projects/flutter-lite-camera/): the same "give me one RGB frame" contract, across three desktop operating systems. That makes it a natural front end for barcode, OCR, and capture-vision pipelines in Python — the kind of scripts explored on [Dynamsoft CodePool](https://www.dynamsoft.com/codepool/).

{{< figure src="/images/litecam-pipeline.png" alt="LiteCam pipeline: native capture backends feeding PyCamera.captureFrame() and PyWindow" caption="One frame API, three native backends, any consumer — OpenCV, a barcode SDK, or the built-in preview window." >}}

## Highlights

- **Cross-platform capture** — Windows, Linux, and macOS behind one API.
- **RGB frames, not camera-object soup** — `captureFrame()` returns `(width, height, size, data)` with raw RGB bytes, ready for OpenCV or any recognition SDK.
- **Built-in preview window** — `PyWindow` shows frames live and lets you draw contours and text on top, which makes debugging a scanning pipeline much faster than saving JPEGs.
- **Small and embeddable** — a thin native layer; no heavy framework pulled in.

## Install

```bash
pip install lite-camera
```

## Quick start

```python
import litecam

camera = litecam.PyCamera()

if camera.open(0):
    window = litecam.PyWindow(camera.getWidth(), camera.getHeight(), "Camera Stream")

    while window.waitKey('q'):
        frame = camera.captureFrame()
        if frame is not None:
            width, height, size, data = frame
            window.showFrame(width, height, data)

    camera.release()
```

## Processing frames with OpenCV

```python
import numpy as np, cv2

frame = camera.captureFrame()
rgb = np.frombuffer(frame[3], dtype=np.uint8).reshape(frame[1], frame[0], 3)
gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
```
