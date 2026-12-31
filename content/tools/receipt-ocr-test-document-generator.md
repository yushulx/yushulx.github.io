---
title: "Free Online Receipt & OCR Test Document Generator"
date: 2026-12-30
lastmod: 2026-12-30
description: "Generate synthetic OCR test receipts and wrapped text blocks with exact line-level ground truth. Export PNG and metadata JSON at 150-300 DPI."
summary: "A free browser-based generator for synthetic OCR test documents: retail receipts with line items, tax and barcodes, or wrapped text blocks, with PNG and line-level JSON ground truth."
keywords: ["receipt generator", "OCR test document generator", "synthetic receipt image", "OCR test data", "receipt image generator", "text block generator", "ground truth OCR", "sample receipt for testing"]
tags: ["document", "tool"]
tool_category: "Scanning & OCR"
weight: 110
app: "receipt-ocr-test-document-generator"
app_version: "20261231b"
hide_from_home: true
features: ["Receipt & text block", "Line-level ground truth", "PNG & JSON"]
cover:
  image: "/images/tools/receipt-ocr-test-document-generator-preview.jpg"
  alt: "Free Online Receipt & OCR Test Document Generator screen showing the Receipt & OCR Test Document Generator preview"
  caption: "A free browser-based generator for synthetic OCR test documents: retail receipts with line items, tax and barcodes, or wrapped text blocks, with PNG and line-level JSON ground truth."
tool_hint: 'Tip: Edit line items as <code>name|qty|price</code>, switch to <strong>Text block</strong> for plain wrapped OCR samples, and compare the downloaded JSON lines with your OCR output.'
howto_name: "How to generate a synthetic receipt for OCR testing"
howto_time: "PT1M"
schema_subcategory: "Receipt & OCR Test Document Generator"
schema_requirements: "Requires JavaScript and WebAssembly; runs entirely in the browser with no upload"
howto:
  - name: "Choose receipt or text block"
    text: "Use the Receipt tab for a retail receipt with totals and a barcode, or the Text block tab for a wrapped paragraph."
  - name: "Edit the content"
    text: "Change the store name, address, line items, tax rate, payment, width, text size, margin, and DPI."
  - name: "Read the preview and ground truth"
    text: "The preview shows the rendered page and the Ground truth panel lists the metadata grid and JSON with every printed line."
  - name: "Download PNG or JSON"
    text: "Download the metadata JSON to score OCR output."
faqs:
  - q: "Are the receipts real?"
    a: "No. Every page is stamped SPECIMEN and uses fictional stores, items, and barcodes for OCR testing only."
  - q: "What is the ground truth?"
    a: "The JSON metadata lists every printed line in order, the item count, subtotal, tax, total, change, page size, DPI, and pixel dimensions."
  - q: "What can I use the PNG for?"
    a: "The page renders at 150-300 DPI with clean 5x7 monospaced text, so it is suitable for OCR evaluation and document-capture pipeline tests."
  - q: "Which DPI should I choose?"
    a: "150 or 200 DPI is typical for screen and mobile capture tests; 300 DPI gives print-quality pages for scanner pipelines."
---

{{< tldr >}}
This is a **free online receipt and OCR test document generator**. Create a realistic synthetic **retail receipt** with line items, tax, payment, change, and a Code 128 footer, or a wrapped **OCR text block**, then export **PNG** together with line-level **metadata JSON** you can score OCR output against. Every page is stamped SPECIMEN; everything runs locally in your browser.
{{< /tldr >}}

## What this receipt and OCR test document generator does

The Receipt tab lays out a full retail receipt from the store name, address, line items, tax rate, payment, and footer barcode, using a built-in 5x7 font so the letters have clean, predictable edges. The Text block tab wraps a paragraph to the chosen width and prints the resulting lines. Both views render a PNG page at the chosen DPI.

## How ground truth helps OCR evaluation

The metadata JSON contains the exact lines printed on the page in order, the computed subtotal, tax, total, and change, plus page dimensions, DPI, and pixel size. Run your OCR engine on the downloaded PNG and compare the output line by line with the JSON.

## How to use this tool

1. **Choose receipt or text block.** Use the Receipt tab for a retail receipt with totals and a barcode, or the Text block tab for a wrapped paragraph.
2. **Edit the content.** Change the store name, address, line items, tax rate, payment, width, text size, margin, and DPI.
3. **Read the preview and ground truth.** The preview shows the rendered page and the Ground truth panel lists the metadata grid and JSON with every printed line.
4. **Download PNG or JSON.** Download the metadata JSON to score OCR output.
