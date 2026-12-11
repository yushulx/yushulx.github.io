---
title: "If the Model Is Already Smart, What Is a Skill For?"
date: 2026-12-11
summary: "A benchmark with and without Dynamsoft agent skills: same correctness (98.2 vs 97.0), half the time and tool calls. Skills don't make the model smarter — they remove API rediscovery."
description: "A benchmark with and without Dynamsoft agent skills: same correctness (98.2 vs 97.0), half the time and tool calls. Skills don't make the model smarter — they remove API rediscovery."
lastmod: 2026-12-11
tags: ["agents", "dynamsoft", "barcode", "mrz", "document"]
related: ["/posts/flutter-capture-vision-from-barcodes-to-passports", "/posts/flutter-barcode-sdk-one-codebase-six-platforms"]
faqs:
  - q: "Did the skills make the agent more accurate?"
    a: "Not on this task: 98.2 vs 97.0, with all six correctness dimensions identical. The 1.2-point gap is the efficiency dimension."
  - q: "What did the skills actually improve?"
    a: "Cost: 296 s / 29 tool calls / 85.1k tokens with skills, against 580 s / 54 / 109.6k without. The baseline spent the extra turns rediscovering package names, template strings, and page output."
  - q: "What does a skill contain that a smart model doesn't already know?"
    a: "Vendor-specific facts: package names, template strings, license-init order per language, which result-item constants exist in a binding, TD3 field names. Training recall of exact spellings is unreliable."
  - q: "Does a skill replace the documentation or an MCP server?"
    a: "No. Skills carry patterns, routing, and pitfalls. The Dynamsoft MCP supplies live doc search, samples, current versions, trial licenses, and test images."
  - q: "How do I install the Dynamsoft skills?"
    a: |
      ```bash
      npx skills add yushulx/dynamsoft-sdk-skill                              # pick skills interactively
      npx skills add yushulx/dynamsoft-sdk-skill --skill capture-vision-desktop  # one skill
      ```

      The same files work in Claude Code, Cursor, Codex, and OpenCode.
cover:
  image: "/images/dynamsoft-skill-benchmark.jpg"
  alt: "The benchmark's four generated test images: a QR code, a Code128 barcode, a rotated photographed page, and a synthetic passport MRZ"
  caption: "The benchmark's gold test assets, clockwise from top-left: a QR code, a Code128 barcode, a synthetic TD3 passport MRZ, and a photographed page rotated 7° on a dark background — the three capabilities both agents had to build."
  relative: false
---

{{< tldr >}}
I built [Dynamsoft agent skills](https://github.com/yushulx/dynamsoft-sdk-skill) and benchmarked them against the same agent without skills. **Without skills: 97.0/100, all three capabilities passing. With skills: 98.2/100 in 296 s instead of 580 s, 29 tool calls instead of 54.** Correctness did not change. The skill removed rediscovery of package names, template strings, and API quirks.
{{< /tldr >}}

## Why write a skill at all?

Ask a coding agent to add barcode scanning and it produces plausible code immediately. For a commercial SDK, plausible is not enough: package names, template strings, and initialization order differ per language and version. A skill is a markdown file that states those facts before the agent starts guessing.

I expected skills to fix incorrect code. The benchmark below shows a different effect.

## Benchmark: skills on vs off

Task: a Python CLI that decodes QR/Code128, reads MRZ from a passport data page, and detects and perspective-corrects a photographed document — with its own test images and a one-command self test reporting pass/fail per capability. Both arms used the identical prompt, the same free-tier model (`opencode/subq-savant-1.4-free`), and the same license. Web search and fetch tools were denied in both arms. The only variable was whether the nine Dynamsoft skills were installed.

Grading is scripted against generated gold assets — a QR code, a Code128 barcode, a rotated page with known corners, and a synthetic TD3 passport (number `L898902C3`) — with no LLM judge. Design, rubric, and per-run data are in the [benchmark directory](https://github.com/yushulx/dynamsoft-sdk-skill/tree/main/benchmark).

| | With skills | Without skills | Δ |
| --- | ---: | ---: | ---: |
| Score (100) | **98.2** | **97.0** | +1.2 |
| Barcode / document / MRZ (out of 40) | 40 / 40 | 40 / 40 | 0 |
| Capabilities actually working | 3 of 3 | 3 of 3 | 0 |
| Wall time | **296 s** | **580 s** | −49% |
| Tool calls | **29** | **54** | −46% |
| Tokens | **85.1k** | **109.6k** | −22% |
| Steps | **26** | **36** | −28% |

Both arms passed all three capabilities and all six correctness dimensions. The baseline — same pretrained model, SDK installed locally for inspection — still needed roughly twice the time and tool calls. The difference is cost, not correctness.

## Where did the baseline spend its extra calls?

The transcripts show the same pattern: extra turns establishing the package name, the template strings, and how to write a normalized page out. Those are lookup problems, not reasoning problems.

### Facts that must be looked up

Correct desktop Python code for this SDK depends on details like these:

- Import path follows the package: `dynamsoft_barcode_reader_bundle` vs `dynamsoft_capture_vision_bundle`. Class names are identical.
- Capability is selected by template string (`ReadBarcodes_Default`, `DetectAndNormalizeDocument_Default`, `ReadPassportAndId`). Pass `EnumPresetTemplate.PT_READ_BARCODES.value`, not the enum itself.
- The flattened page is a `CRIT_DESKEWED_IMAGE` item. `CRIT_NORMALIZED_IMAGE` does not exist in this binding.
- `ImageData` has no `save_to_file`/`width`/`height`. Use `ImageIO().save_to_file(image_data, path)`, or rebuild pixels from `get_bytes()`/`get_stride()`/`get_width()`.
- On a TD3 passport the number is under `passportNumber`. `documentNumber` is an ID-card field and returns `None` — silently, which looks like a failed read.
- Initialize the license **before** creating the router, with a per-language signature (`LicenseManager.init_license(key)` in Python). Then check the result error code; a router created too early fails like a decode error.

A model may recall some of this from training, but exact spellings are version-specific and recall is unreliable. Without a skill it confirms them by inspecting the installed package (`pip show`, imports, trial calls). Several entries are also negations: don't cast result items in Python (`BarcodeResultItem(item)` raises `TypeError`), don't pass the enum, don't guess `documentNumber` on a passport.

### Routing: load one skill, not nine

Skills are split by platform because the SDKs are packaged that way: one router per platform, capabilities selected by template. The benchmark run loaded exactly one skill, `capture-vision-desktop`.

Routing also encodes product choices: barcode-only bundle vs Capture Vision bundle (same router code, different import), and preset document-scanner flow vs router templates when the UX must be custom. Getting those wrong costs a rewrite, not a compile error.

### Pitfalls the samples don't show

Samples cover the happy path. The skill files list the recurring failures instead:

- Check the capture result's error code, not just the exit code. Release native handles (`using`, try-with-resources, `Release()`) or batch jobs leak; reuse one router across a batch.
- Electron: initialize in the main process. The renderer cannot load the native module.
- Keep the installed native assets and model files next to the executable. Splitting binaries from `Templates/`/`Models/` fails at runtime, not at build time.

Two caveats before the conclusion: this is one run per arm on one task and one model, so the 1.2-point score gap is noise and the ~2× cost gap is the part worth re-running; and the isolation was tool-level only — web search/fetch denied, shell not firewalled, baseline had pretrained knowledge and the locally installed SDK to inspect. Skills are versioned text files (`versions.json` baseline, checked weekly by a drift workflow), so their facts can be updated without retraining the model.

## Install

```bash
npx skills add yushulx/dynamsoft-sdk-skill                              # pick skills interactively
npx skills add yushulx/dynamsoft-sdk-skill --skill capture-vision-desktop  # one skill
```

The same skill files work unchanged in Claude Code, Cursor, Codex, and OpenCode.

## When is a skill worth writing?

When integration facts are arbitrary, version-specific, and repeatedly rediscovered: exact spellings, initialization order, per-language differences, known failure modes. The model handles general code generation; the skill supplies the lookup table.

In this benchmark that trade was worth half the time and tool calls at identical correctness — 98.2 vs 97.0, with the entire gap in efficiency.
