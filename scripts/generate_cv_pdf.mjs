#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
if (args.length < 1 || args.includes('--help') || args.includes('-h')) {
  console.error(
    'Usage: node generate_cv_pdf.mjs <input-cv.json> [output.pdf]'
  );
  process.exit(args.length < 1 ? 1 : 0);
}

const inputPath = path.resolve(args[0]);
if (!fs.existsSync(inputPath)) {
  console.error(`Error: Input file not found: ${inputPath}`);
  process.exit(1);
}

const outputPath = args[1]
  ? path.resolve(args[1])
  : path.join(
      path.dirname(inputPath),
      `${path.basename(inputPath, path.extname(inputPath))}.pdf`
    );

const cv = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
const isUk = (cv.locale || '').toLowerCase().startsWith('uk');

const labels = isUk
  ? {
      personalDetails: 'Персональні дані',
      location: 'Локація',
      email: 'Email',
      phone: 'Телефон',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      languages: 'Мови',
      profile: 'Профіль',
      technicalSkills: 'Технічні навички',
      experience: 'Досвід роботи',
      achievements: 'Досягнення',
      techStack: 'Стек технологій',
      certifications: 'Сертифікати',
      education: 'Освіта',
    }
  : {
      personalDetails: 'Personal Details',
      location: 'Location',
      email: 'Email',
      phone: 'Phone',
      linkedin: 'LinkedIn',
      github: 'GitHub',
      languages: 'Languages',
      profile: 'Profile',
      technicalSkills: 'Technical Skills',
      experience: 'Experience',
      achievements: 'Achievements',
      techStack: 'Tech Stack',
      certifications: 'Certifications',
      education: 'Education',
    };

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanUrlLabel(url = '') {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
}

const nameParts = (cv.basics?.fullName || '').trim().split(/\s+/);
const displayName =
  nameParts.length === 2 ? `${nameParts[1]} ${nameParts[0]}` : cv.basics?.fullName || '';

const languagesLine = (cv.languages || [])
  .map((l) => `${l.name} — ${l.level}`)
  .join(', ');

const skillCategoriesHtml = Object.entries(cv.skills || {})
  .map(([category, items]) => {
    const list = (items || []).map((item) => item.title).join(', ');
    return `<li><strong>${esc(category)}:</strong> ${esc(list)}</li>`;
  })
  .join('\n');

const jobs = cv.workExperience || [];
function renderJob(job) {
  const achievements = (job.achievements || [])
    .map((a) => `<li>${esc(a)}</li>`)
    .join('\n');
  const stack = (job.techStack || []).join(', ');
  const period = job.period ? `${job.period.start} – ${job.period.end}` : '';
  return `
      <article class="job">
        <div class="job-header">
          <div class="job-title-group">
            <h3 class="job-role">${esc(job.role)}</h3>
            <div class="job-company">${esc(job.company)}</div>
          </div>
          <div class="job-period">${esc(period)}</div>
        </div>
        <div class="job-sublabel">${esc(labels.achievements)}</div>
        <ul class="achievements">
          ${achievements}
        </ul>
        <div class="tech-stack"><strong>${esc(labels.techStack)}:</strong> ${esc(stack)}</div>
      </article>
    `;
}

const firstJobHtml = jobs.length > 0 ? renderJob(jobs[0]) : '';
const restJobsHtml = jobs.slice(1).map(renderJob).join('\n');

const certificatesHtml = (cv.certificates || [])
  .map((cert) => {
    const hasLink = cert.link && cert.link !== '#';
    const titleHtml = hasLink
      ? `<a href="${esc(cert.link)}" target="_blank" rel="noopener">${esc(cert.title)}</a>`
      : esc(cert.title);
    return `
      <div class="timeline-row">
        <div class="timeline-date">${esc(cert.date)}</div>
        <div class="timeline-marker"></div>
        <div class="timeline-content">
          <div class="timeline-title">${titleHtml}</div>
        </div>
      </div>
    `;
  })
  .join('\n');

const educationHtml = (cv.education || [])
  .map((edu) => {
    const period = edu.date ? `${edu.date.start} – ${edu.date.end}` : '';
    const location = edu.location ? `, ${edu.location}` : '';
    const titleLine =
      edu.diploma && edu.speciality
        ? `${edu.diploma} — ${edu.speciality}`
        : edu.text || edu.diploma || edu.speciality || '';
    return `
      <div class="timeline-row">
        <div class="timeline-date">${esc(period)}</div>
        <div class="timeline-marker"></div>
        <div class="timeline-content">
          <div class="timeline-title">${esc(titleLine)}</div>
          <div class="timeline-subtitle">${esc(edu.title)}${esc(location)}</div>
        </div>
      </div>
    `;
  })
  .join('\n');

const summaryHtml = (cv.basics?.summary || [])
  .map((p) => `<p>${esc(p)}</p>`)
  .join('\n');

const contacts = cv.contacts || {};
const contactItems = [
  cv.basics?.location
    ? `<div class="contact-item"><span class="contact-label">${esc(labels.location)}:</span> ${esc(cv.basics.location)}</div>`
    : '',
  contacts.email
    ? `<div class="contact-item"><span class="contact-label">${esc(labels.email)}:</span> <a href="mailto:${esc(contacts.email)}">${esc(contacts.email)}</a></div>`
    : '',
  contacts.phone
    ? `<div class="contact-item"><span class="contact-label">${esc(labels.phone)}:</span> <a href="tel:${esc(contacts.phone.replace(/\s+/g, ''))}">${esc(contacts.phone)}</a></div>`
    : '',
  contacts.linkedin
    ? `<div class="contact-item"><span class="contact-label">${esc(labels.linkedin)}:</span> <a href="${esc(contacts.linkedin)}">${esc(cleanUrlLabel(contacts.linkedin))}</a></div>`
    : '',
  contacts.github
    ? `<div class="contact-item"><span class="contact-label">${esc(labels.github)}:</span> <a href="${esc(contacts.github)}">${esc(cleanUrlLabel(contacts.github))}</a></div>`
    : '',
  languagesLine
    ? `<div class="contact-item"><span class="contact-label">${esc(labels.languages)}:</span> ${esc(languagesLine)}</div>`
    : '',
]
  .filter(Boolean)
  .join('\n      ');

const html = `<!DOCTYPE html>
<html lang="${isUk ? 'uk' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <title>${esc(displayName)} — CV</title>
  <style>
    @page {
      size: A4;
      margin: 12mm 14mm 12mm 14mm;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial, sans-serif;
      font-size: 9.1pt;
      line-height: 1.38;
      color: #111111;
      background: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    a {
      color: #111111;
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }

    .header {
      padding-bottom: 8pt;
      border-bottom: 2.5pt solid #000000;
      margin-bottom: 12pt;
    }

    .header h1 {
      font-size: 24pt;
      font-weight: 800;
      letter-spacing: 0.6pt;
      text-transform: uppercase;
      line-height: 1.1;
      color: #000000;
    }

    .header-subtitle {
      margin-top: 3pt;
      font-size: 10.5pt;
      font-weight: 600;
      color: #222222;
    }

    .header-headline {
      margin-top: 2pt;
      font-size: 8.6pt;
      color: #444444;
    }

    .section {
      margin-bottom: 9.5pt;
    }

    .section-keep {
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .keep-with-first {
      break-inside: avoid;
      page-break-inside: avoid;
      margin-bottom: 9.5pt;
    }

    .section-title {
      display: inline-block;
      background: #000000;
      color: #ffffff;
      font-size: 9.6pt;
      font-weight: 700;
      letter-spacing: 0.9pt;
      text-transform: uppercase;
      padding: 2.2pt 6.5pt;
      margin-bottom: 5pt;
      break-after: avoid;
      page-break-after: avoid;
    }

    .contact-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 2pt 14pt;
      font-size: 9pt;
      color: #1a1a1a;
    }

    .contact-item {
      white-space: nowrap;
    }

    .contact-label {
      font-weight: 600;
      color: #000000;
    }

    .profile p {
      margin-bottom: 5pt;
      text-align: left;
      color: #1a1a1a;
    }

    .profile p:last-child {
      margin-bottom: 0;
    }

    .skills-list {
      list-style: disc;
      padding-left: 14pt;
    }

    .skills-list li {
      margin-bottom: 2.5pt;
      font-size: 9pt;
      line-height: 1.38;
    }

    .job {
      margin-bottom: 9.5pt;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .job:last-child {
      margin-bottom: 0;
    }

    .job-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10pt;
      margin-bottom: 2pt;
    }

    .job-role {
      font-size: 10pt;
      font-weight: 700;
      color: #000000;
    }

    .job-company {
      font-size: 9.2pt;
      font-weight: 600;
      color: #333333;
    }

    .job-period {
      font-size: 8.8pt;
      font-weight: 600;
      color: #333333;
      white-space: nowrap;
    }

    .job-sublabel {
      font-size: 8.8pt;
      font-weight: 700;
      color: #111111;
      margin-top: 2pt;
      margin-bottom: 2pt;
    }

    .achievements {
      list-style: disc;
      padding-left: 14pt;
      margin-bottom: 4pt;
    }

    .achievements li {
      margin-bottom: 2pt;
      font-size: 9pt;
      line-height: 1.38;
    }

    .tech-stack {
      font-size: 8.6pt;
      color: #222222;
      line-height: 1.35;
    }

    .timeline {
      display: flex;
      flex-direction: column;
      gap: 3.5pt;
    }

    .timeline-row {
      display: grid;
      grid-template-columns: 98pt 12pt 1fr;
      align-items: baseline;
      font-size: 9pt;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .timeline-date {
      color: #444444;
      font-size: 8.6pt;
      white-space: nowrap;
    }

    .timeline-marker {
      position: relative;
      display: flex;
      justify-content: center;
    }

    .timeline-marker::before {
      content: "";
      display: inline-block;
      width: 4.5pt;
      height: 4.5pt;
      background: #000000;
      transform: translateY(-1pt);
    }

    .timeline-title {
      font-weight: 600;
      color: #111111;
    }

    .timeline-subtitle {
      font-size: 8.7pt;
      color: #333333;
    }
  </style>
</head>
<body>
  <header class="header">
    <h1>${esc(displayName)}</h1>
    ${cv.basics?.title ? `<div class="header-subtitle">${esc(cv.basics.title)}</div>` : ''}
    ${cv.basics?.headline ? `<div class="header-headline">${esc(cv.basics.headline)}</div>` : ''}
  </header>

  <section class="section">
    <h2 class="section-title">${esc(labels.personalDetails)}</h2>
    <div class="contact-grid">
      ${contactItems}
    </div>
  </section>

  ${
    summaryHtml
      ? `<section class="section profile">
    <h2 class="section-title">${esc(labels.profile)}</h2>
    ${summaryHtml}
  </section>`
      : ''
  }

  ${
    skillCategoriesHtml
      ? `<section class="section">
    <h2 class="section-title">${esc(labels.technicalSkills)}</h2>
    <ul class="skills-list">
      ${skillCategoriesHtml}
    </ul>
  </section>`
      : ''
  }

  ${
    jobs.length > 0
      ? `<section class="section">
    <div class="keep-with-first">
      <h2 class="section-title">${esc(labels.experience)}</h2>
      ${firstJobHtml}
    </div>
    ${restJobsHtml}
  </section>`
      : ''
  }

  ${
    certificatesHtml
      ? `<section class="section section-keep">
    <h2 class="section-title">${esc(labels.certifications)}</h2>
    <div class="timeline">
      ${certificatesHtml}
    </div>
  </section>`
      : ''
  }

  ${
    educationHtml
      ? `<section class="section section-keep">
    <h2 class="section-title">${esc(labels.education)}</h2>
    <div class="timeline">
      ${educationHtml}
    </div>
  </section>`
      : ''
  }
</body>
</html>
`;

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(
    'Google Chrome / Chromium binary not found. Set CHROME_PATH environment variable.'
  );
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cv-pdf-'));
const tmpHtmlPath = path.join(tmpDir, 'cv.html');
const chromeProfileDir = path.join(tmpDir, 'chrome-profile');

try {
  fs.writeFileSync(tmpHtmlPath, html, 'utf8');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const chromeBin = findChromeBinary();
  execFileSync(
    chromeBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      `--user-data-dir=${chromeProfileDir}`,
      '--no-pdf-header-footer',
      `--print-to-pdf=${outputPath}`,
      pathToFileURL(tmpHtmlPath).href,
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const stat = fs.statSync(outputPath);
  console.log(`Generated PDF: ${outputPath} (${stat.size} bytes)`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
