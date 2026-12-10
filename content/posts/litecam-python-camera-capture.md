---
title: "LiteCam for Python: Native Camera Capture on Windows, Linux, and macOS"
date: 2026-12-10
summary: "A small CPython extension that grabs RGB frames from a camera and puts them on screen — DirectShow, V4L2, and AVFoundation behind one API, ready for OpenCV or a barcode SDK."
description: "A small CPython extension that grabs RGB frames from a camera and puts them on screen — DirectShow, V4L2, and AVFoundation behind one API, ready for OpenCV or a barcode SDK."
lastmod: 2026-12-11
tags: ["python", "camera", "opencv"]
project: python-lite-camera
faqs:
  - q: "LiteCam or OpenCV for Python camera capture?"
    a: "Use LiteCam when you need raw RGB frames for a recognition SDK with a small capture layer and a plain preview window, identically on Windows, Linux, and macOS. Use OpenCV when you need its image processing anyway; the two compose well (LiteCam captures, OpenCV processes)."
  - q: "Which platforms and backends are supported?"
    a: "Windows (DirectShow), Linux (V4L2), and macOS (AVFoundation), behind one PyCamera API."
  - q: "What format does captureFrame() return?"
    a: "A (width, height, size, data) tuple where data is row-major RGB888 bytes. Wrap it with numpy.frombuffer(...).reshape(height, width, 3) for OpenCV, remembering to convert RGB to BGR for OpenCV."
  - q: "How do I install it?"
    a: "pip install lite-camera (PyPI). No OpenCV installation is required for capture."
cover:
  image: "/images/litecam-pipeline.png"
  alt: "LiteCam capture pipeline: DirectShow, V4L2, and AVFoundation feed PyCamera.captureFrame(), which returns RGB888 frames to OpenCV or a barcode SDK"
  caption: "The pipeline in one picture: three native capture backends, one RGB frame API, any consumer."
  relative: false
---

{{< tldr >}}
LiteCam (`pip install lite-camera`) is a small CPython extension that captures **RGB888 frames from a camera on Windows (DirectShow), Linux (V4L2), and macOS (AVFoundation)** behind one API — no OpenCV required for the capture part. `captureFrame()` returns raw `(width, height, size, data)` bytes ready for OpenCV or a barcode/MRZ SDK, and a built-in `PyWindow` preview helps debug a scanning pipeline live.
{{< /tldr >}}

`pip install opencv-python` gives you `cv2.VideoCapture` and a lot of convenience — along with a heavy dependency graph, an opaque backend selection, and GUI windows that behave differently on every desktop. For quick experiments that is fine. For a recognition pipeline that needs *one clean RGB frame per request*, a camera abstraction that thin is both more than you want and less than you need.

**[LiteCam for Python](https://github.com/yushulx/python-lite-camera)** is the alternative: a small CPython extension over a C++ camera library (`litecam`), giving you RGB frames and a plain preview window on **Windows, Linux, and macOS** — without pulling OpenCV in for the capture part.

## What is LiteCam for Python?

LiteCam is a thin wrapper over a C++ library that talks to each platform's native capture API:

| Platform | Capture backend |
| --- | --- |
| Windows | DirectShow |
| Linux | V4L2 |
| macOS | AVFoundation |

The Python package ships as `lite-camera` on PyPI and exposes two objects: `PyCamera` for capture and `PyWindow` for display. (The pipeline diagram is the cover image at the top of this article.)

## The API

`PyCamera`:

| Method | What it does |
| --- | --- |
| `open(index)` | Opens a camera; returns whether it succeeded |
| `getDeviceList()` | Lists available video devices |
| `listMediaTypes()` | Lists the media types the device reports |
| `setResolution(w, h)` | Requests a capture size |
| `captureFrame()` | Returns `(width, height, size, data)` — `data` is RGB888 bytes |
| `getWidth()` / `getHeight()` | The current frame size |
| `release()` | Closes the device |

`PyWindow`:

| Method | What it does |
| --- | --- |
| `waitKey(key)` | Waits for input; returns `False` when `key` is pressed or the window closes |
| `showFrame(w, h, rgbdata)` | Displays one RGB frame |
| `drawContour(points)` | Draws a contour over the displayed frame |
| `drawText(text, x, y, fontSize, color)` | Draws text over the displayed frame |

Plus four save helpers — `saveJpeg`, `savePng`, `saveJpegInMemory`, `savePngInMemory` — that write a captured buffer straight to disk or memory, which is handy for logging a frame that failed to decode.

## Quick start

```python
import litecam

camera = litecam.PyCamera()

if camera.open(0):
    window = litecam.PyWindow(
        camera.getWidth(), camera.getHeight(), "Camera Stream")

    while window.waitKey('q'):
        frame = camera.captureFrame()
        if frame is not None:
            width, height, size, data = frame
            window.showFrame(width, height, data)

    camera.release()
```

## What format does captureFrame() return?

`captureFrame()` returns a tuple, not an image object:

- `width`, `height` — frame dimensions in pixels
- `size` — the byte count (`width * height * 3`)
- `data` — a bytes object holding **RGB888** pixels, row-major

That is deliberate. Raw bytes are the common denominator: every recognition SDK accepts a buffer plus geometry, and every imaging library can wrap it without a copy. To turn a frame into an OpenCV image:

```python
import numpy as np, cv2

width, height, size, data = camera.captureFrame()
rgb = np.frombuffer(data, dtype=np.uint8).reshape(height, width, 3)
bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)   # OpenCV expects BGR
```

To feed a barcode reader instead, pass `data` with `width`/`height` exactly as you would to any other SDK — for example the Dynamsoft Python packages used in the [barcode samples on CodePool](https://www.dynamsoft.com/codepool/demos/?utm_source=yushulx.me&utm_medium=referral&utm_campaign=post-litecam-python).

## Drawing on the preview

`PyWindow` is not a GUI toolkit — it is a debugging aid with the two primitives that matter when you are tuning a scanning pipeline: contours and text.

```python
window.drawContour([(x1, y1), (x2, y2), (x3, y3), (x4, y4)])
window.drawText("QR_CODE: 0123456789", 20, 40, 18, (0, 255, 0))
window.showFrame(width, height, data)
```

Drawing the decoder's reported quadrilateral over the live frame is the fastest way to tell a bad camera crop from a bad decode.

## Building from source

The wheel is on PyPI:

```bash
pip install lite-camera
```

To work on the extension itself:

```bash
python setup.py develop     # development install
python setup.py bdist_wheel # build a wheel
python setup.py sdist       # source distribution
```

The extension links the `litecam` C++ library, which lives next to the other native capture code in the `cmake-cpp-barcode-qrcode-mrz` repository. Building requires the platform's C++ toolchain — MSVC on Windows, a normal `build-essential` setup on Linux, Xcode command-line tools on macOS.

## When should you use LiteCam instead of OpenCV?

Use LiteCam when:

- you need raw RGB frames for a recognition SDK and want the capture layer to stay small;
- you are writing a desktop tool that must behave the same on Windows, Linux, and macOS;
- you want a preview window without dragging in a GUI toolkit.

Reach for OpenCV when you need its image processing anyway, or when `cv2.VideoCapture` already covers the platform you ship on. The two compose fine: LiteCam for capture, OpenCV for processing, a barcode or MRZ SDK for recognition.
