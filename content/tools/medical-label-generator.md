---
title: "Free Online Medical Device Label Generator (ISBT 128 & HIBCC)"
date: 2026-12-30
lastmod: 2026-12-30
description: "Encode ISBT 128 and HIBCC medical labels with ISBT 128 donation codes, HIBCC LIC and product numbers, Code 128/Data Matrix previews and parsed JSON."
summary: "A free browser-based medical label generator covering ISBT 128 and HIBCC profiles, with build and parse validation, a specimen label preview, barcode artifacts and decoded ground truth."
keywords: ["ISBT 128 generator", "HIBCC label generator", "medical device label", "UDI barcode generator", "blood product label", "ISBT DIN", "HIBCC LIC", "medical label test data"]
tags: ["document", "tool"]
tool_category: "Barcodes & Labels"
weight: 70
app: "medical-label-generator"
app_version: "20261231a"
hide_from_home: true
features: ["ISBT 128 & HIBCC", "Code 128 / Data Matrix", "Ground truth"]
cover:
  image: "/images/tools/medical-label-generator-preview.jpg"
  alt: "Free Online Medical Device Label Generator (ISBT 128 & HIBCC) screen showing the Medical Label Generator preview"
  caption: "A free browser-based medical label generator covering ISBT 128 and HIBCC profiles, with build and parse validation, a specimen label preview, barcode artifacts and decoded ground truth."
tool_hint: 'Tip: Switch between <strong>ISBT 128</strong> and <strong>HIBCC</strong>, edit the fields or click <strong>Randomize</strong>, and compare the built payload with the decoded ground truth.'
howto_name: "How to generate an ISBT 128 or HIBCC medical label"
howto_time: "PT1M"
schema_subcategory: "Medical Label Generator"
schema_requirements: "Requires JavaScript and WebAssembly; runs entirely in the browser with no upload"
howto:
  - name: "Pick a labeling profile"
    text: "Select ISBT 128 for transfusion and blood products or HIBCC for medical devices and supplies."
  - name: "Enter the label fields"
    text: "Fill in the ISBT donation identification number, product code, expiry and collection dates, ABO/Rh, or the HIBCC LIC, product number and check character."
  - name: "Review the specimen label"
    text: "The preview shows a specimen label with its Code 128 or Data Matrix symbol and human-readable text, plus the encoded payload."
  - name: "Compare ground truth and download"
    text: "The parsed record shows the decoded fields; download the label PNG, barcode PNG, or JSON."
faqs:
  - q: "What is ISBT 128?"
    a: "ISBT 128 is an international standard for the identification, labeling, and information transfer of medical products of human origin, including blood components. The donation identification number starts with a four-character facility identifier."
  - q: "What does HIBCC encode?"
    a: "HIBCC labels use a Labeler Identification Code (LIC), a product or catalog number, and a check character, commonly carried in a Code 128 or Data Matrix barcode."
  - q: "Are these labels usable on real products?"
    a: "No. They are synthetic specimen labels for testing label printing, parsing, and scanning systems."
  - q: "Is the barcode generated locally?"
    a: "Yes. Payload building, parsing, and rendering all run in your browser with no upload."
---

{{< tldr >}}
This is a **free online medical label generator** that builds and validates **ISBT 128** and **HIBCC** label payloads, previews a specimen label with its **Code 128** or **Data Matrix** barcode, and shows the decoded ground truth. Download the label PNG, a standalone barcode PNG, or JSON. Synthetic labels only; everything runs locally in your browser.
{{< /tldr >}}

## What this medical label generator does

Choose ISBT 128 or HIBCC and enter the fields required by that profile. The tool uses the SymbolGen payload builder to validate and encode the data, then renders a specimen label with the correct barcode and human-readable text. The parsed output lists each decoded field, so you can compare what was encoded with what a reader should return.

## ISBT 128 and HIBCC profiles

ISBT 128 covers a 13-character donation identification number, product code, expiry and collection dates, ABO and Rh groups, and optional flags. HIBCC covers the labeler identification code, product or catalog number, and an automatically calculated check character.

## How to use this tool

1. **Pick a labeling profile.** Select ISBT 128 for transfusion and blood products or HIBCC for medical devices and supplies.
2. **Enter the label fields.** Fill in the ISBT donation identification number, product code, expiry and collection dates, ABO/Rh, or the HIBCC LIC, product number and check character.
3. **Review the specimen label.** The preview shows a specimen label with its Code 128 or Data Matrix symbol and human-readable text, plus the encoded payload.
4. **Compare ground truth and download.** The parsed record shows the decoded fields; download the label PNG, barcode PNG, or JSON.
