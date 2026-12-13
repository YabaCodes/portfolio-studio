# Universal `profile.json` Schema (v1.0)

Every client lives in `clients/<client-slug>/profile.json` (with optional files like `cv.pdf`, `avatar.webp`, or `og-preview.png` inside `clients/<client-slug>/assets/`).  
When `CLIENT=<client-slug>` is built, Astro mounts `clients/<client-slug>/assets/` as the site's root public folder—so `/cv.pdf` and `/avatar.webp` work automatically without ever exposing another client's files.

## Theme Presets & Persona Defaults

| Persona | `theme.preset` | `theme.mode` | Recommended `sectionOrder` |
| :--- | :--- | :--- | :--- |
| **Doctors & Medical Researchers** | `medical-clinical` | `dark` or `light` (live toggle) | `hero → metrics → trackRecord → workflow → interactiveMap → experience → projects → competencies → education → contact` *(palettes: `surgical-teal`, `clinical-cobalt`, `cardiology-crimson`, `academic-indigo`)* |
| **Hardware / Process Engineers** | `cad-blueprint` | `dark` or `light` | `hero → metrics → projects → experience → competencies → publications → education → contact` |
| **Software / AI Engineers** | `obsidian-systems` | `dark` | `hero → metrics → projects → experience → competencies → publications → education → contact` |
| **Full-Stack / DevTools Devs** | `dev-terminal` | `dark` | `hero → metrics → about → experience → projects → publications → competencies → education → contact` |
| **Directors / Senior Managers** | `editorial-executive` | `light` | `hero → metrics → about → experience → projects → competencies → education → contact` |
| **Program / Product Managers** | `split-dossier` | `light` | `hero → metrics → experience → projects → competencies → education → contact` |
| **Undergrads / Interns** | `campus-bento` | `light` | `hero → metrics → projects → education → experience → competencies → contact` |
| **Grad Students / Researchers** | `academic-notebook` | `light` | `hero → education → publications → projects → experience → competencies → contact` |

### Accent Color Override
Set `theme.accentColor` to `null` to use the theme's built-in palette, or supply any 6-digit hex code (e.g. `"#B45309"`, `"#0D9488"`, `"#4F46E5"`) to personalize a client's site in seconds.

## Null-Safe Behavior & Optional Enhancements
All themes automatically omit empty sections:
- `profile.nativeName: null` → optional multilingual/native-script subtitle alongside your name (e.g., Amharic, Chinese, Japanese)
- `projects[].image: null` → renders crisp text-only cards; supply `"/project-diagram.webp"` to display a visual cover
- `projects[].imageFit: "cover" | "contain"` → use `"contain"` for portrait mobile screenshots so mixed mobile/web cards stay aligned in a fixed letterbox frame
- `projects[].confidential: true` + `projects[].highlightStat` → renders an **NDA / Confidential KPI Header Banner** (`Confidential / NDA Program` + bold impact metric) for proprietary engineering or enterprise projects without screenshots
- `publications[].featured: true` + `summary` + `links[]` → upgrades a keynote talk, patent, or first-author paper into a highlighted spotlight card with multiple action links (`Slides`, `Paper`, `Code`)
- `testimonials: []` → hides Endorsements / Peer Quotes block
- `contact.calendarUrl: null` → hides "Book a Call" button; supply a Cal.com or Calendly URL to enable scheduling
- `contact.formEndpoint: null` → optional zero-backend Formspree / Web3Forms POST endpoint to render an inline contact form
- `profile.avatarUrl: null` → falls back cleanly to `profile.monogram`
- `profile.resumeUrl: null` → hides PDF Download link (`Editorial Executive`, `Split Dossier`, and `Academic Notebook` fall back to 1-click Print PDF)

## Content Guardrails (Checked by `npm run validate`)

Keep client text inside these limits so typography stays balanced across mobile and desktop:

| Field | Recommended Limit |
| :--- | :--- |
| `profile.tagline` | 4–10 words (1–2 display lines) |
| `profile.summary` | 1–2 paragraphs (40–70 words total) |
| `metrics` | 3 items; `value` ≤ 8 characters (e.g. `160 ppm`, `$11M`, `3.92`) |
| `experience[].highlights` | 2–3 concise bullets per role |
| `projects` | 2–3 strongest programs, capstones, or initiatives |
| `competencies` | 2–3 groups with 4–6 concise tags each |

See `src/schema/profile.schema.ts` for the strict Zod TypeScript definition and `clients/_demo-*/profile.json` for complete valid examples.
