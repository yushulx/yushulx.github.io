---
title: "MRZ"
description: "Machine-readable zone (MRZ) recognition and parsing for passports and ID cards: TD1/TD2/TD3 formats, check digits, and parsed fields."
---

An **MRZ (machine-readable zone)** is the fixed-width block of OCR-B text at the bottom of a passport or ID card: TD3 passports use two lines of 44 characters, TD1 ID cards three lines of 30, and TD2 two lines of 36. Its fields carry **check digits**, so a parsed read (passport number, date of birth, expiry) is arithmetically verifiable — which is what separates MRZ parsing from free-form OCR of the same document.

**Start here:**

- [Flutter Capture Vision](/projects/flutter-capture-vision/) — `VisionTask.mrz` returns composed text, parsed fields, and document type
- [From Barcodes to Passports](/posts/flutter-capture-vision-from-barcodes-to-passports/) — the MRZ section explains formats, check digits, and why resolution matters

One practical rule: MRZ needs a **1080p-or-better** camera feed. At 640×480 the characters are only a few pixels tall and nothing parses reliably.

Related topics: [Document](/tags/document/), [Barcode](/tags/barcode/), [Flutter](/tags/flutter/).
