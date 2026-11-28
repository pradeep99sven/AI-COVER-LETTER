# AI Cover Letter Generator

A full-stack SaaS web application for generating personalized, ATS-friendly cover letters from uploaded resumes and target job descriptions.

## Features
- **Cover Letter Generator**: Full candidate & role intake form, in-memory PDF/DOCX/TXT resume parsing, 7 writing tones, 3 print-ready document templates, and 7 output languages.
- **Live Document Preview & AI Editor**: Direct inline editing, multiple saved versions, AI regeneration, length adjustment (shorter/longer), grammar polish, tone switching, per-paragraph rewriting, recruiter email-ready conversion, AI writing suggestions, clipboard copy, print layout, and PDF/DOCX downloads.
- **AI Resume Analyzer**: Resume-to-job ATS keyword match scoring, matched vs. missing keywords, strengths & gaps breakdown, bullet phrasing upgrades, and LinkedIn headline suggestions.
- **User Dashboard & Saved Library**: Real-time statistics, tone match chart, live search, status/tone filters, duplicate, and delete controls.
- **Authentication & Cloud Storage**: Google Sign-In via Firebase Authentication and owner-isolated Firestore persistence (`firestore.rules`), plus an instant local workspace mode.

## Environment Variables
Configure secrets in `.env` (locally) or in **Settings > Secrets** (in AI Studio):

- `GEMINI_API_KEY` — Required server-side Gemini API key used by `/api/ai/*` routes. Never exposed to the browser.
- `APP_URL` — Public URL of the deployed application.

Firebase web client config is stored in `firebase-applet-config.json` (provisioned automatically in AI Studio).

## Local Development
```bash
npm install
npm run dev
```
The Express + Vite full-stack server runs on `http://localhost:3000`.

## Testing & Verification
```bash
npm run lint
npx --yes tsx --test src/utils/coreLogic.test.ts
npx eslint firestore.rules
```

## Production Build & Deployment
```bash
npm run build
NODE_ENV=production npm start
```
