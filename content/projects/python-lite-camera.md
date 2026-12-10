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
---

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
