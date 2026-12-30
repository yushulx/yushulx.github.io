---
title: "Free Online NDEF Message Generator for NFC Tags"
date: 2026-12-30
lastmod: 2026-12-30
description: "Build and parse NFC NDEF messages with URI, Text, MIME, Smart Poster, AAR and external records. Inspect decoded fields and download raw bytes, hex or JSON."
summary: "A free browser-based NDEF message generator and decoder for NFC tags: compose single or multi-record messages, choose Base64 or hex payloads, inspect the wire bytes, and download the result."
keywords: ["NDEF message generator", "NFC tag generator", "NDEF encoder", "NDEF decoder", "Smart Poster NDEF", "Android Application Record", "NFC test data", "NDEF hex"]
tags: ["developer", "tool"]
tool_category: "Developer Tools"
weight: 80
app: "ndef-message-generator"
app_version: "20261231a"
hide_from_home: true
features: ["7 record types", "Binary & JSON export", "Parsed ground truth"]
cover:
  image: "/images/tools/ndef-message-generator-preview.jpg"
  alt: "Free Online NDEF Message Generator for NFC Tags screen showing the NDEF Message Generator preview"
  caption: "A free browser-based NDEF message generator and decoder for NFC tags: compose single or multi-record messages, choose Base64 or hex payloads, inspect the wire bytes, and download the result."
tool_hint: 'Tip: Pick a record type tab, fill in the fields, and add more records under <strong>Multi-record</strong> to see the assembled NDEF message and decoded table update.'
howto_name: "How to generate an NDEF message"
howto_time: "PT1M"
schema_subcategory: "NDEF Message Generator"
schema_requirements: "Requires JavaScript and WebAssembly; runs entirely in the browser with no upload"
howto:
  - name: "Choose a record type"
    text: "Select URI, Text, MIME, Smart Poster, Android Application Record, or External Type and fill in its fields."
  - name: "Add records if needed"
    text: "Open the Multi-record tab to append several records; each row has its own type, fields, and encoding."
  - name: "Inspect the wire output"
    text: "The tool shows the NDEF message size, byte-count limits, hex preview, and the decoded record table."
  - name: "Download the message"
    text: "Save the raw NDEF binary, a text byte listing, or a JSON file describing every record."
faqs:
  - q: "What is an NDEF message?"
    a: "NDEF (NFC Data Exchange Format) is the NFC Forum's standard binary message format for data exchanged with NFC tags and devices."
  - q: "Which record types can I create?"
    a: "URI, Text, MIME, Smart Poster, Android Application Record (AAR), external type records, and multi-record messages."
  - q: "What is the maximum message size?"
    a: "The page warns when a message exceeds 4096 bytes, the common limit for many NFC tags."
  - q: "Is my data sent anywhere?"
    a: "No. Encoding, parsing, and byte generation all happen in your browser."
---

{{< tldr >}}
This is a **free online NDEF message generator** for NFC tag testing. Compose single or multi-record **NDEF** messages from URI, Text, MIME, Smart Poster, Android Application Record, or external type records, choose Base64 or hex payloads, and inspect the encoded byte stream. The page builds the wire format, parses it back into a decoded record table, and lets you download the raw binary, byte listing, or JSON. Everything runs in your browser.
{{< /tldr >}}

## What this NDEF message generator does

Pick a record type and enter its fields: a URI, localized text, MIME type and payload, Smart Poster content, package name, or external domain and type. Add multiple records in the Multi-record tab to assemble a complete message. The tool encodes the NDEF binary format, decodes it again, and shows each record's TNF, type, ID, payload length, and content.

## Wire output and downloads

The wire output panel shows the assembled NDEF bytes in hex, the message size, and any size warning. You can download the raw .bin file, a human-readable byte listing, or JSON that contains both the request and the decoded record structure.

## How to use this tool

1. **Choose a record type.** Select URI, Text, MIME, Smart Poster, Android Application Record, or External Type and fill in its fields.
2. **Add records if needed.** Open the Multi-record tab to append several records; each row has its own type, fields, and encoding.
3. **Inspect the wire output.** The tool shows the NDEF message size, byte-count limits, hex preview, and the decoded record table.
4. **Download the message.** Save the raw NDEF binary, a text byte listing, or a JSON file describing every record.
