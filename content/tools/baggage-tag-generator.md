---
title: "Free Online Baggage Tag Generator"
date: 2026-12-30
lastmod: 2026-12-30
description: "Build two-part IATA-style baggage tags with BSM1 payloads and PDF417, Code 128, QR or Data Matrix barcodes. Download tag PNG, barcode PNG and JSON."
summary: "A free browser-based baggage tag generator that renders two-part IATA-style tags with BSM1 payloads, 2D and linear barcodes, and downloadable PNG or JSON output for airport scanning tests."
keywords: ["baggage tag generator", "IATA baggage tag", "BSM1 barcode generator", "PDF417 baggage tag", "airport baggage test data", "airline tag generator", "baggage tag QR", "synthetic baggage tag"]
tags: ["document", "tool"]
tool_category: "Barcodes & Labels"
weight: 60
app: "baggage-tag-generator"
app_version: "20261231a"
hide_from_home: true
features: ["BSM1 payload", "PDF417 / QR", "Ground-truth JSON"]
cover:
  image: "/images/tools/baggage-tag-generator-preview.jpg"
  alt: "Free Online Baggage Tag Generator screen showing the Baggage Tag Generator preview"
  caption: "A free browser-based baggage tag generator that renders two-part IATA-style tags with BSM1 payloads, 2D and linear barcodes, and downloadable PNG or JSON output for airport scanning tests."
tool_hint: 'Tip: Fill in the passenger and flight fields or click <strong>Randomize</strong>, then switch the barcode type and download the full tag or just the barcode.'
howto_name: "How to generate a baggage tag"
howto_time: "PT1M"
schema_subcategory: "Baggage Tag Generator"
schema_requirements: "Requires JavaScript and WebAssembly; runs entirely in the browser with no upload"
howto:
  - name: "Fill in the tag fields"
    text: "Enter the airline code, routing, flight, Julian date, passenger name, booking reference, weight, piece count, and class code."
  - name: "Choose the barcode"
    text: "Pick PDF417, Code 128, QR Code, or Data Matrix for the tag's primary and secondary barcodes."
  - name: "Preview the two-part tag"
    text: "The preview shows the tag front with its barcode and human-readable text, plus the printed payload built from the BSM1 fields."
  - name: "Download the outputs"
    text: "Save the full tag PNG, a standalone barcode PNG, or the JSON with the exact payload string."
faqs:
  - q: "Are these valid airline baggage tags?"
    a: "No. They are synthetic specimen tags for testing scanners and imaging pipelines, not usable for travel."
  - q: "What does BSM1 mean?"
    a: "BSM1 is a compact, pipe-delimited sampling of baggage tag fields used here for testing: tag number, routing, flight, passenger, booking reference, weight, piece count, and class."
  - q: "Which barcode types are supported?"
    a: "PDF417, Code 128, QR Code, and Data Matrix. PDF417 is the classic airline baggage tag symbology."
  - q: "Can I download only the barcode?"
    a: "Yes. A standalone barcode PNG is available alongside the full tag image and the JSON payload."
---

{{< tldr >}}
This is a **free online baggage tag generator** for airline and airport scanning tests. It builds a two-part, IATA-style baggage tag with a **BSM1 payload** and renders it with **PDF417**, **Code 128**, **QR Code**, or **Data Matrix** barcodes. Download the tag PNG, a standalone barcode PNG, and the payload JSON. Synthetic tags only; everything runs in your browser.
{{< /tldr >}}

## What this baggage tag generator does

Enter the airline and tag details, and the tool lays out a two-part baggage tag with the routing and destination codes, passenger name, flight number, Julian date, weight, and piece count. The BSM1 payload is assembled from those fields, rendered as a barcode on the tag, and shown in full so you can verify the exact string.

## What is in the JSON

The metadata JSON lists every field, the computed Julian date, the selected barcode type, and the final BSM1 payload string. That makes the tag easy to pair with a barcode reader test.

## How to use this tool

1. **Fill in the tag fields.** Enter the airline code, routing, flight, Julian date, passenger name, booking reference, weight, piece count, and class code.
2. **Choose the barcode.** Pick PDF417, Code 128, QR Code, or Data Matrix for the tag's primary and secondary barcodes.
3. **Preview the two-part tag.** The preview shows the tag front with its barcode and human-readable text, plus the printed payload built from the BSM1 fields.
4. **Download the outputs.** Save the full tag PNG, a standalone barcode PNG, or the JSON with the exact payload string.
