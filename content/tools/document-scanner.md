---
title: "Free Online Document Scanner — Scan to PDF"
date: 2026-12-16
lastmod: 2026-12-30
app_version: "20261230a"
description: "Scan documents in your browser using your camera or photos. Automatic page detection, perspective correction, filters, and PDF export — free, no uploads."
summary: "A free browser-based document scanner with multi-page capture, automatic edge detection, perspective correction, and PDF, PNG, or long-image export. Runs entirely on your device."
keywords: ["free document scanner", "online document scanner", "scan to PDF", "multi-page document scanner", "camera document scanner", "perspective correction", "browser scanner", "no upload"]
tags: ["document", "tool"]
tool_category: "Scanning & OCR"
weight: 10
featured: true
hide_from_home: true
app: "document-scanner"
features: ["Camera scan", "Multi-page PDF", "Runs on-device"]
cover:
  image: "/images/tools/document-scanner-preview.jpg"
  alt: "The free online document scanner showing a captured invoice page ready to export as PDF"
  caption: "Capture pages with your camera or import photos, then export a multi-page PDF."
  relative: false
howto:
  - name: "Start the camera or import photos"
    text: "Click Start camera and allow camera access, or click Import images and select one or more photos (or drag and drop images onto the scanner panel)."
  - name: "Frame the page and capture"
    text: "Hold the document inside the camera view. The detected page boundary is outlined in teal; tap the round shutter button to capture, or enable Auto capture in Settings to capture once the boundary is stable."
  - name: "Review and adjust the page"
    text: "On the result screen, use Rotate to turn the page, Edit to drag the four page corners, Sort to reorder pages, and Color, Grayscale, or Binary to clean up the scan."
  - name: "Export to PDF or PNG"
    text: "Choose Save, then Export as PDF, Export as images (PNG), or Export as long image. The file is generated on your device and downloaded directly."
faqs:
  - q: "Is this document scanner free?"
    a: "Yes. It is free to use on this page with no account, watermark, or signup."
  - q: "Are my documents uploaded?"
    a: "No. Detection, perspective correction, filters, and PDF generation all run locally in your browser, and your images are never uploaded. Only the same site analytics as the rest of yushulx.me load."
  - q: "Can I scan without a camera?"
    a: "Yes. Click Import images, or drag and drop photos onto the panel. Camera access is optional and only used for live capture."
  - q: "Does it recognize text (OCR)?"
    a: "No. It finds the page boundary, flattens the perspective, applies filters, and exports PDF or PNG images, but it does not extract text."
  - q: "Why does auto-capture not trigger?"
    a: "Auto capture is off by default. Turn it on in Settings, keep all four page corners inside the frame, and hold still — or tap the shutter button to capture manually."

---

{{< tldr >}}
This is a **free online document scanner** that turns photos or live camera frames into clean, flattened pages and a **multi-page PDF**. It finds the page boundary automatically, corrects perspective, applies Color, Grayscale, or Binary filters, lets you rotate, reorder, and fine-tune corners, and exports **PDF, PNG, or a stitched long image**. Everything runs in your browser — images are never uploaded — and it works on desktop and mobile with no account, watermark, or install.
{{< /tldr >}}

## What this document scanner does

Point your camera at a page and the scanner outlines the document boundary in real time. Capture it and the app crops to that boundary, flattens the perspective, and shows the cleaned page in a result view. You can keep adding pages, import existing photos instead, adjust any corner by hand, and export the whole set as one PDF or as separate PNG files. The detection, rectification, and PDF generation run entirely on your device in the browser; nothing is uploaded.

## How to scan a document to PDF

1. **Start the scanner.** Click **Start camera** and allow camera access, or click **Import images** to load one or more photos from your device. You can also drag and drop image files onto the scanner panel.
2. **Capture each page.** In camera mode, keep the whole page inside the frame. A teal outline marks the detected boundary. Tap the round shutter button for each page — captured pages collect as thumbnails along the bottom. If you prefer hands-free capture, open **Settings** and turn on **Auto capture**.
3. **Review and refine.** When you are done, tap the arrow button to open the result screen. Use **Rotate**, **Edit** (drag the four corners), **Sort** (drag rows or use the up/down buttons), and the **Color / Grayscale / Binary** filters.
4. **Export.** Tap **Save** and choose **Export as PDF** for a multi-page A4 PDF, **Export as images (PNG)** for one file per page, or **Export as long image** to stitch pages into a single tall PNG. The file is generated locally and downloaded by your browser.

## Worked example: turn a tilted invoice photo into a PDF

You can reproduce the whole flow with a synthetic test image: download the [sample invoice photo](/images/tools/document-scanner-sample.jpg) (1440 × 1080 — a paper invoice photographed at an angle on a desk).

1. Click **Import images** in the scanner above and choose `document-scanner-sample.jpg`. You can also drop the file onto the panel.
2. The detector finds the four paper corners and the app straightens the page. The result screen should show the invoice upright, cropped to the paper edges, and readable from "NORTHWIND" down to the total due of **$258.77**.
3. Tap **Save → Export as PDF**. The browser downloads `document_<timestamp>.pdf` containing one A4 page with the rectified invoice.
4. Optional: open **Edit** on the result screen to drag any corner handle and re-apply the perspective correction, or switch to **Grayscale** for a smaller, text-focused scan.

{{< figure src="/images/tools/document-scanner-result.jpg" alt="The document scanner result screen showing the rectified Northwind invoice upright and cropped to the paper edges" caption="The result screen after importing the sample invoice: detected automatically, straightened, and ready to export. The invoice is readable from NORTHWIND down to the TOTAL DUE of $258.77." >}}

| Export option | What you get | Good for |
| --- | --- | --- |
| Export as PDF | One A4 page per captured page, each page drawn from a high-quality JPEG (0.95) | Sharing, printing, archiving multi-page documents |
| Export as images (PNG) | One PNG per page as currently filtered | Editing elsewhere, pasting into notes |
| Export as long image | A single PNG with consecutive pages stitched vertically and overlapping bands trimmed | Receipts, long lists, continuous notes |

## Supported and not supported

| Capability | This tool |
| --- | --- |
| Camera scanning | Live preview with boundary outline, manual shutter, optional auto-capture when the boundary is stable. Requires HTTPS or localhost and camera permission. Switch cameras and choose a resolution preset in Settings. |
| Image import | JPG, PNG, WebP, BMP, GIF and other formats the browser can decode. Select multiple files, or drag and drop them onto the panel. |
| Multi-page workflow | Captures collect as thumbnails; reorder pages by dragging or with the up/down buttons; remove thumbnails from the camera bar. |
| Perspective correction | Automatic from the detected corners, or manual via **Edit** (drag the four handles). |
| Filters and rotation | Color, Grayscale, and Binary per page; rotate 90° per page. |
| Exports | Multi-page PDF (A4), PNG per page, and a stitched long PNG. |
| OCR / text extraction | **Not offered.** This tool cleans and exports page images; it does not read text. |
| Cloud storage or batch API | **Not offered.** There is no backend, upload endpoint, or account system. |
| Page limits | No fixed page cap; pages live in browser memory, so very large sets are bounded by device RAM and browser canvas limits. Long-image export checks canvas size limits and reports an error instead of producing a broken file. |
| Persistence | Nothing is saved between visits. Refreshing or closing the tab discards captured pages. |
