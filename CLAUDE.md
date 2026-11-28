# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A static resume site generated from data. There are no dependencies, no `package.json`, no linter and no tests; the build is a single dependency-free Node script.

## Commands

- Build: `node src/build.js` writes `dist/index.html` and `dist/Easton-Gibson-Resume.pdf`.
- PDF generation needs Chrome/Chromium. The script checks `$CHROME_PATH`, then the macOS Chrome path, `/usr/bin/google-chrome`, `/usr/bin/chromium` and `/usr/bin/chromium-browser`. If none is found it warns and skips the PDF, so HTML still builds.

## Architecture

- `src/resume.json` holds all content. Edit it to change resume text.
- `src/modern.css` holds all styling. `build.js` inlines it into a `<style>` tag, so the output is one self-contained HTML file.
- `src/build.js` is the only code. It renders the JSON into HTML with template strings, then runs headless Chrome (`--print-to-pdf`) on the generated `dist/index.html`.
- The PDF is therefore the HTML rendered under `@media print`. Print-only tweaks live in `modern.css`. The "Download PDF" button (`.dl`) is hidden in print and has larger print font sizes.
- The "Download PDF" button is a plain `<a href="Easton-Gibson-Resume.pdf" download>` pointing at the pre-built PDF. Nothing is generated in the browser.
- The PDF filename comes from `name` in `resume.json` (`<Name-With-Dashes>-Resume.pdf`).
- Layout is hardcoded in `build.js`. The sidebar shows only the first 3 entries of `skills` (`Object.entries(r.skills).slice(0, 3)`), and the "Strengths" section reads `skills['Soft Skills']`. Reordering or renaming skill categories in the JSON changes what appears where.

## Deployment

- `dist/` is committed to git, including the PDF. After changing content or CSS, rebuild and commit `dist/`.
- `dist/index.html` and the PDF are generated. Never edit them by hand. Change `src/resume.json` or `src/modern.css`, run `node src/build.js`, and commit both outputs together so they stay in sync.
- `.github/workflows/pages.yml` deploys to GitHub Pages on push to `main`. CI runs `node src/build.js` on ubuntu-latest with Node 20 and no Chrome step. Whether a PDF is regenerated there depends on `/usr/bin/google-chrome` being present on the runner. Treat the committed `dist/*.pdf` as the source of truth.
