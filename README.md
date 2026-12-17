# cv-json-to-pdf

An Antigravity global skill and standalone Node.js script that generates a clean, ATS-friendly, print-optimized A4 monochrome PDF resume from a structured CV JSON file (`cv.json` or `cv.uk.json`) using headless Google Chrome.

## Features

- **ATS-friendly A4 monochrome layout** with clean typography, clickable links, and print pagination rules (`@page`, orphan/widow prevention).
- **Automatic EN / UK localization** based on `locale` (`"en"` or `"uk"`).
- **Zero npm dependencies** — uses only Node.js built-ins and headless Google Chrome / Chromium.
- **Automatic temp file cleanup** — temporary HTML and Chrome profile directories are removed automatically after PDF generation.

## Requirements

- Node.js 18+
- Google Chrome or Chromium installed (or set `CHROME_PATH` to the browser binary path)

## Usage

```bash
node scripts/generate_cv_pdf.mjs <path/to/cv.json> [path/to/output.pdf]
```

If `[path/to/output.pdf]` is omitted, the PDF is written to the same directory with the same basename (e.g., `data/cv.json` → `data/cv.pdf`).

## Installing as an Antigravity Global Skill

Clone or place this repository in:

```text
~/.gemini/config/skills/cv-json-to-pdf/
```
