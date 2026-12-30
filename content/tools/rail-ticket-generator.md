---
title: "Free Online UIC 918.3 Rail Ticket Generator"
date: 2026-12-30
lastmod: 2026-12-30
description: "Generate synthetic UIC 918.3 rail tickets with U_HEAD fields, layout tables, extra records and barcodes. Preview the RCT2 card and export PNG, TXT or JSON."
summary: "A free browser-based UIC 918.3 rail ticket generator that encodes U_HEAD headers, layout tables and extra records, previews an RCT2-style ticket card, and exports PNG, payload text or JSON."
keywords: ["UIC 918.3 generator", "rail ticket generator", "RCT2 ticket", "U_HEAD barcode", "train ticket test data", "rail barcode generator", "ticket payload encoder", "synthetic rail ticket"]
tags: ["document", "tool"]
tool_category: "Barcodes & Labels"
weight: 90
app: "rail-ticket-generator"
app_version: "20261231a"
hide_from_home: true
features: ["UIC 918.3 payload", "RCT2-style preview", "PNG, TXT & JSON"]
cover:
  image: "/images/tools/rail-ticket-generator-preview.jpg"
  alt: "Free Online UIC 918.3 Rail Ticket Generator screen showing the Rail Ticket Generator preview"
  caption: "A free browser-based UIC 918.3 rail ticket generator that encodes U_HEAD headers, layout tables and extra records, previews an RCT2-style ticket card, and exports PNG, payload text or JSON."
tool_hint: 'Tip: Adjust the U_HEAD fields, edit the layout rows and extra records, then switch the barcode type and check the parsed ground truth before downloading.'
howto_name: "How to generate a UIC 918.3 rail ticket"
howto_time: "PT1M"
schema_subcategory: "Rail Ticket Generator"
schema_requirements: "Requires JavaScript and WebAssembly; runs entirely in the browser with no upload"
howto:
  - name: "Set the U_HEAD header"
    text: "Enter the company code, ticket key, edition time, flags, language, and header fields."
  - name: "Edit layout and extra records"
    text: "Adjust the layout table rows (line, column, height, width, format, text) and add any extra records."
  - name: "Choose a barcode and preview"
    text: "Select the barcode type; the preview draws an RCT2-style ticket card with the fields placed by the layout grid."
  - name: "Download the outputs"
    text: "Save the ticket card PNG, barcode PNG, payload TXT, or JSON containing the parsed structure."
faqs:
  - q: "What is UIC 918.3?"
    a: "UIC 918.3 is the railway standard for encoding ticket data in a 2D barcode, including a U_HEAD header, layout definitions, and optional extra records."
  - q: "Are these tickets valid for travel?"
    a: "No. They are synthetic specimen tickets for testing rail barcode readers and document workflows."
  - q: "Which barcodes can I use?"
    a: "Choose from the supported 2D barcodes; the preview renders the ticket card and the barcode separately."
  - q: "Does the tool parse the payload back?"
    a: "Yes. The parsed ground truth lists the header fields, layout rows, extra records, and any parse warnings."
---

{{< tldr >}}
This is a **free online UIC 918.3 rail ticket generator** for travel-document scanning tests. Enter **U_HEAD** header fields, define layout rows and extra records, pick a barcode type, and preview an **RCT2-style ticket card** with its barcode. The tool builds the payload, parses it back into a structured ground truth, and lets you download the ticket PNG, barcode PNG, payload TXT, or JSON. Synthetic tickets only; everything runs in your browser.
{{< /tldr >}}

## What this rail ticket generator does

The page encodes a UIC 918.3 ticket payload from the U_HEAD header fields, a layout table describing text positions and formats, and optional extra records. It renders an RCT2-style ticket card with those fields placed in the grid and the barcode printed alongside.

## Parsed ground truth

After building the payload, the tool parses it back and lists the header fields, edition date and time, flags, layout fields, and extra records. Any parse errors or warnings are shown so the generated test ticket is easy to verify.

## How to use this tool

1. **Set the U_HEAD header.** Enter the company code, ticket key, edition time, flags, language, and header fields.
2. **Edit layout and extra records.** Adjust the layout table rows (line, column, height, width, format, text) and add any extra records.
3. **Choose a barcode and preview.** Select the barcode type; the preview draws an RCT2-style ticket card with the fields placed by the layout grid.
4. **Download the outputs.** Save the ticket card PNG, barcode PNG, payload TXT, or JSON containing the parsed structure.
