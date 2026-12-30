---
title: "Free Online MICR Check Generator (E-13B & CMC-7)"
date: 2026-12-30
lastmod: 2026-12-30
description: "Generate synthetic MICR check images in E-13B or CMC-7 with routing, account and check numbers, ABA validation, 300 DPI PNG, PDF and metadata JSON."
summary: "A free browser-based MICR check generator that renders synthetic check test documents in E-13B or CMC-7 with validated ABA routing numbers, PNG/PDF export and structured MICR metadata."
keywords: ["MICR check generator", "E-13B generator", "CMC-7 generator", "MICR line generator", "ABA routing number validator", "check test data", "synthetic check image", "MICR OCR testing"]
tags: ["document", "tool"]
tool_category: "Documents & Forms"
weight: 50
app: "micr-check-generator"
app_version: "20261231a"
hide_from_home: true
features: ["E-13B & CMC-7", "ABA routing check", "PNG & PDF"]
cover:
  image: "/images/tools/micr-check-generator-preview.jpg"
  alt: "Free Online MICR Check Generator (E-13B & CMC-7) screen showing the MICR Check Generator preview"
  caption: "A free browser-based MICR check generator that renders synthetic check test documents in E-13B or CMC-7 with validated ABA routing numbers, PNG/PDF export and structured MICR metadata."
tool_hint: 'Tip: Choose E-13B or CMC-7, click <strong>Randomize</strong> for a valid routing number, or type your own and watch the ABA check-digit status update live.'
howto_name: "How to generate a MICR check test document"
howto_time: "PT1M"
schema_subcategory: "MICR Check Generator"
schema_requirements: "Requires JavaScript and WebAssembly; runs entirely in the browser with no upload"
howto:
  - name: "Pick a MICR standard"
    text: "Select E-13B (North America) or CMC-7 (much of Europe and Latin America)."
  - name: "Fill in the check details"
    text: "Enter routing, account and check numbers plus optional amount, currency, date, bank name, payee and memo fields."
  - name: "Verify the routing number"
    text: "The ABA check-digit status shows whether the routing number is valid; Randomize generates a compliant number for you."
  - name: "Download the check"
    text: "Save the check as a 300 DPI PNG or vector PDF, and copy the metadata JSON with the exact MICR line."
faqs:
  - q: "Are these real checks?"
    a: "No. Every document is clearly marked SPECIMEN and is intended only for testing MICR reading, OCR, and document-capture pipelines."
  - q: "What is the difference between E-13B and CMC-7?"
    a: "E-13B uses a magnetic ink character set common in the United States, Canada, and several other countries. CMC-7 is a seven-bar font used in France, Spain, Italy, and parts of Latin America."
  - q: "Does the tool validate routing numbers?"
    a: "Yes. For E-13B the page checks the nine-digit ABA routing number with its weighted check digit and reports validity in the metadata."
  - q: "What resolution is the output?"
    a: "The PNG renders at 300 DPI by default for print-quality MICR testing, and the vector PDF keeps the line sharp at any size."
---

{{< tldr >}}
This is a **free online MICR check generator** for synthetic bank check test data. It renders **E-13B** and **CMC-7** MICR lines with routing, account, and check numbers, optional amount, payee, and memo fields, validates the ABA routing check digit, and exports a 300 DPI **PNG**, a vector **PDF**, and **metadata JSON**. Synthetic documents only; everything runs locally in your browser.
{{< /tldr >}}

## What this MICR check generator does

Fill in the check line fields and the tool draws a specimen check with the MICR line printed in the built-in E-13B or CMC-7 glyphs at the standard character pitch. Amount, currency, date, bank name, payee, and memo populate the body of the check. Randomize creates a fresh valid set including a routing number whose ABA check digit is correct.

## Ground truth for capture pipelines

The metadata JSON records the standard, the exact MICR line, the routing, account and check numbers, character pitch, line box, and whether the routing number passed validation. That gives OCR and MICR readers a precise reference for testing.

## How to use this tool

1. **Pick a MICR standard.** Select E-13B (North America) or CMC-7 (much of Europe and Latin America).
2. **Fill in the check details.** Enter routing, account and check numbers plus optional amount, currency, date, bank name, payee and memo fields.
3. **Verify the routing number.** The ABA check-digit status shows whether the routing number is valid; Randomize generates a compliant number for you.
4. **Download the check.** Save the check as a 300 DPI PNG or vector PDF, and copy the metadata JSON with the exact MICR line.
