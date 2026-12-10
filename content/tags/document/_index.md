---
title: "Document"
description: "Document capture fundamentals: finding page boundaries (four corners), cropping and rectifying, and feeding normalized pages to recognition."
---

Document capture starts with geometry: **where is the page in the frame?** Boundary detection returns the four corners in source-image coordinates, which unlocks the capture overlay during scanning and the perspective crop/rectify that produces a clean page image for downstream OCR, MRZ, or barcode steps.

**Start here:**

- [Flutter Capture Vision](/projects/flutter-capture-vision/) — `VisionTask.documentDetection` returns the four corners per frame
- [From Barcodes to Passports](/posts/flutter-capture-vision-from-barcodes-to-passports/) — the document-boundary section and how corners map to the preview

Related topics: [MRZ](/tags/mrz/), [Flutter](/tags/flutter/), [Camera](/tags/camera/).
