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

## Expected JSON Structure

Below is the schema expected by `scripts/generate_cv_pdf.mjs`. All sections except `basics.fullName` are optional—empty or omitted sections are skipped automatically.

```json
{
  "locale": "en",
  "basics": {
    "fullName": "Doe Jane",
    "title": "Full Stack Engineer",
    "location": "Kyiv, Ukraine (Remote)",
    "headline": "10+ years experience | Fintech, E-commerce | AWS Certified",
    "summary": [
      "First profile paragraph describing core experience and domain focus.",
      "Second profile paragraph highlighting architecture, tooling, and leadership."
    ]
  },
  "contacts": {
    "email": "jane.doe@example.com",
    "phone": "+380 00 000 0000",
    "linkedin": "https://www.linkedin.com/in/janedoe/",
    "github": "https://github.com/janedoe"
  },
  "languages": [
    {
      "name": "English",
      "level": "Advanced (C1)"
    },
    {
      "name": "Ukrainian",
      "level": "Native"
    }
  ],
  "skills": {
    "Languages": [
      { "title": "TypeScript" },
      { "title": "Python" }
    ],
    "Frameworks": [
      { "title": "Vue.js / Nuxt / Pinia" },
      { "title": "FastAPI" }
    ],
    "Cloud & DevOps": [
      { "title": "AWS (ECS, Lambda, RDS)" },
      { "title": "Docker / Kubernetes" }
    ]
  },
  "workExperience": [
    {
      "role": "Senior Full Stack Engineer",
      "company": "Acme Fintech",
      "period": {
        "start": "Jan 2023",
        "end": "Present"
      },
      "achievements": [
        "Architected a scalable web platform using Nuxt, TypeScript, and Node.js.",
        "Designed PostgreSQL schemas and AWS serverless workflows."
      ],
      "techStack": ["Nuxt", "Vue.js", "TypeScript", "Node.js", "PostgreSQL", "AWS"]
    }
  ],
  "certificates": [
    {
      "title": "AWS Certified Solutions Architect – Professional",
      "date": "October 2024",
      "link": "https://example.com/verify/cert-id"
    }
  ],
  "education": [
    {
      "title": "National Technical University",
      "location": "Kyiv",
      "diploma": "Master's Degree",
      "speciality": "Computer Science",
      "date": {
        "start": "Sep 2010",
        "end": "Jun 2015"
      }
    }
  ]
}
```

### Field Notes

- **`locale`**: `"en"` (default) or `"uk"` — automatically localizes all section headings and contact labels.
- **`basics.fullName`**: Two-word `"Last First"` names are rendered as `FIRST LAST` in the header; any other format is rendered as-is.
- **`skills`**: Object mapping arbitrary category names (rendered as bold labels) to arrays of objects with a `title` property.
- **`certificates[].link`**: Rendered as a clickable link in the PDF unless omitted or set to `"#"`.
- **`education[]`**: Uses `diploma — speciality` as the heading if both are provided, falling back to `text`, `diploma`, or `speciality`.

## Installing as an Antigravity Global Skill

Clone or place this repository in:

```text
~/.gemini/config/skills/cv-json-to-pdf/
```
