---
title: "Free Online Camera Calibration Test Chart Generator"
date: 2026-12-30
lastmod: 2026-12-30
description: "Create checkerboard, dot grid, ChArUco, slanted-edge SFR, grayscale, distortion grid and print-quality test charts as PNG or PDF with geometry JSON."
summary: "A free browser-based generator for camera calibration and imaging test charts: checkerboard, dot grid, ChArUco, SFR slanted edge, grayscale steps, distortion grid and print-quality cards, with exact geometry metadata."
keywords: ["camera calibration chart", "checkerboard generator", "ChArUco board generator", "SFR test chart", "dot grid calibration", "grayscale test chart", "print quality card", "free test chart generator"]
tags: ["image", "tool"]
tool_category: "Developer Tools"
weight: 40
app: "camera-calibration-test-chart-generator"
app_version: "20261231a"
hide_from_home: true
features: ["7 chart types", "PNG & PDF", "Geometry JSON"]
cover:
  image: "/images/tools/camera-calibration-test-chart-generator-preview.jpg"
  alt: "Free Online Camera Calibration Test Chart Generator screen showing the Camera Calibration Test Chart Generator preview"
  caption: "A free browser-based generator for camera calibration and imaging test charts: checkerboard, dot grid, ChArUco, SFR slanted edge, grayscale steps, distortion grid and print-quality cards, with exact geometry metadata."
tool_hint: 'Tip: Pick a chart tab, tune columns, rows, square or spacing sizes in millimetres, then download the PNG or vector PDF together with its geometry JSON.'
howto_name: "How to generate a camera calibration test chart"
howto_time: "PT1M"
schema_subcategory: "Camera Calibration Test Chart Generator"
schema_requirements: "Requires JavaScript and WebAssembly; runs entirely in the browser with no upload"
howto:
  - name: "Choose a chart type"
    text: "Select checkerboard, dots, ChArUco, SFR, grayscale, distortion grid, or quality card from the tabs."
  - name: "Set the geometry"
    text: "Adjust columns, rows, square or spacing sizes, margins, grayscale steps, or target payload, and pick a DPI for the raster output."
  - name: "Check the preview"
    text: "The preview renders the chart at the chosen resolution and the panel shows its exact size in millimetres and pixels."
  - name: "Download chart and metadata"
    text: "Save the chart as PNG or vector PDF, or download the geometry JSON with board dimensions, square sizes, and marker positions."
faqs:
  - q: "Which calibration charts are included?"
    a: "Seven chart types: checkerboard, dot grid, ChArUco, slanted-edge SFR, stepped grayscale, distortion grid, and print-quality cards."
  - q: "Is the ChArUco dictionary standard?"
    a: "The generator uses its own compact 4x4 marker dictionary and reports the dictionary name and marker layout in the metadata so results are reproducible."
  - q: "Can I print the chart at exact scale?"
    a: "Yes. The vector PDF preserves millimetre dimensions and the PNG metadata records the exact DPI, so you can verify the printed size before calibrating."
  - q: "Is this test chart generator free and private?"
    a: "Yes. Every chart is generated in your browser with no account, upload, or watermark."
---

{{< tldr >}}
This is a **free online camera calibration test chart generator** that produces seven printable charts: **checkerboard**, **dot grid**, **ChArUco**, **slanted-edge SFR**, **grayscale steps**, **distortion grid**, and **print-quality cards**. Configure the geometry in millimetres, preview the chart instantly, and download a PNG, a vector PDF, or a JSON file with the exact dimensions and marker layout. Everything runs in your browser - no signup, no uploads, no install.
{{< /tldr >}}

## What this calibration chart generator does

Pick a chart tab and the tool draws the pattern with the columns, rows, square size, spacing, margin, grayscale steps, or payload you specify. The preview reflects the exact DPI and millimetre size; the raster PNG and vector PDF are generated from the same layout. A geometry JSON download captures the parameters used, so calibration or image-quality tests remain reproducible.

## Typical uses

Use the checkerboard or dot grid for lens distortion calibration, ChArUco for pose estimation, the slanted-edge SFR target for resolution measurements, stepped grayscale for tonal response, and distortion grids or print-quality cards for printer and scanner checks.

## How to use this tool

1. **Choose a chart type.** Select checkerboard, dots, ChArUco, SFR, grayscale, distortion grid, or quality card from the tabs.
2. **Set the geometry.** Adjust columns, rows, square or spacing sizes, margins, grayscale steps, or target payload, and pick a DPI for the raster output.
3. **Check the preview.** The preview renders the chart at the chosen resolution and the panel shows its exact size in millimetres and pixels.
4. **Download chart and metadata.** Save the chart as PNG or vector PDF, or download the geometry JSON with board dimensions, square sizes, and marker positions.
