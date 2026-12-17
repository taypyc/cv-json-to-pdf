---
name: cv-json-to-pdf
description: >-
  Generates a clean, ATS-friendly, print-optimized A4 monochrome PDF resume from a
  structured CV JSON file (such as `cv.json` or `cv.uk.json`) using Node.js and
  headless Google Chrome. Use whenever the user asks to generate, export, or
  regenerate a PDF from a CV JSON file.
---

# CV JSON to PDF Generator

Generates a clean, ATS-friendly A4 monochrome PDF from a structured CV JSON file (`locale`, `basics`, `contacts`, `languages`, `skills`, `workExperience`, `certificates`, `education`). Supports both English (`locale: "en"`) and Ukrainian (`locale: "uk"`) section headings automatically.

## Steps

1. **Run the generator script** using Node.js, passing the path to the input CV JSON file (and optionally an explicit output PDF path):

   ```bash
   node ~/.gemini/config/skills/cv-json-to-pdf/scripts/generate_cv_pdf.mjs <path/to/cv.json> [path/to/output.pdf]
   ```

   - If `[path/to/output.pdf]` is omitted, the PDF is written to the **same folder** with the same basename and `.pdf` extension (e.g., `data/cv.json` → `data/cv.pdf`, `data/cv.uk.json` → `data/cv.uk.pdf`).
   - Uses headless Google Chrome (`--headless=new --no-sandbox --user-data-dir=<temp> --no-pdf-header-footer --print-to-pdf=...`) so it runs cleanly inside the sandbox with zero leftover temp files.
   - Override Chrome location via `CHROME_PATH` if Chrome is installed in a non-standard path.

2. **Visually verify the generated PDF**:
   - Read the generated `.pdf` file with `read_file` to inspect every rendered page.
   - Confirm there are no orphaned section headings, awkward page breaks, text clipping, or almost-empty trailing pages.
   - If pagination looks off after major content changes, adjust `@page` margins or vertical spacing in [generate_cv_pdf.mjs](./scripts/generate_cv_pdf.mjs) and re-run.
