# Client Onboarding

## 1. Build a portfolio from a CV or a short brief

1. In Codex, attach a CV or paste the person's name, target role, experience, and one project or result they want to feature. Share the material with their permission. Add a theme preference or ask Codex to choose one.
2. Specify what can appear on the public site. Use a private checkout for real profiles and assets. Keep the source CV private and include a downloadable version only if the person approves that copy for publication.
3. Ask Codex to create a profile using the schema below, build the selected theme, and show you a local preview. Confirm dates, links, impact claims, and contact details before sharing it. Leave unknown details blank or ask for them.
4. Review locally before publishing. If you need to share a draft remotely, use an access-controlled environment as described in the [deployment guide](DEPLOYMENT_SOP.md).

## 2. Resume-to-`profile.json` AI Conversion Prompt

Paste the client's Resume text + Intake Form answers at the bottom of this prompt:

```text
You are converting a client's resume, LinkedIn summary, and intake form answers into a strictly valid JSON file conforming to the Portfolio Studio v1.0 schema.

RULES:
1. Output ONLY raw valid JSON (no markdown fences, no comments, no trailing commas).
2. Respect layout guardrails so every template stays clean:
   - profile.tagline: 4–10 words max, crisp and specific.
   - profile.summary: 1–2 concise paragraphs (40–70 words total).
   - metrics: Exactly 3 items; each `value` must be <= 8 characters (e.g., "160 ppm", "$12M+", "3.92", "45+").
   - experience: Top 2–4 most relevant roles; 2–3 impact-focused bullets per role (1–2 lines each).
   - projects: Top 2–3 strongest programs, capstones, or initiatives with clear `stage` and `impact`.
   - competencies: 2–3 logical groups with 4–6 concise items each.
3. Choose defaults by persona if not explicitly specified:
   - Engineer -> theme.preset: "cad-blueprint", mode: "dark", sectionOrder: ["hero","metrics","projects","experience","competencies","publications","education","contact"]
   - Manager  -> theme.preset: "editorial-executive", mode: "light", sectionOrder: ["hero","metrics","about","experience","projects","competencies","education","contact"]
   - Student  -> theme.preset: "campus-bento", mode: "light", sectionOrder: ["hero","metrics","projects","education","experience","competencies","contact"]
4. Never invent numbers, employers, degrees, or links. If an optional field is missing (e.g., publications, coursework, avatarUrl, gpa), set it to `[]` or `null`.
5. Keep tone sharp, credible, and free of buzzword fluff.

REQUIRED JSON SHAPE:
{
  "schemaVersion": "1.0",
  "theme": { "preset": "", "mode": "light", "accentColor": null, "sectionOrder": [] },
  "seo": { "title": "", "description": "", "domain": "", "ogImage": null },
  "profile": {
    "name": "", "monogram": "", "role": "", "tagline": "", "location": "",
    "avatarUrl": null, "resumeUrl": null,
    "availability": { "show": false, "label": "", "tone": "emerald" },
    "summary": []
  },
  "metrics": [{ "value": "", "label": "", "sublabel": "" }],
  "experience": [{ "role": "", "organization": "", "location": "", "period": "", "summary": "", "highlights": [], "tags": [] }],
  "projects": [{ "title": "", "role": "", "period": "", "stage": "", "summary": "", "impact": "", "tags": [], "links": [] }],
  "competencies": [{ "group": "", "items": [] }],
  "education": [{ "degree": "", "institution": "", "period": "", "gpa": null, "focus": null, "coursework": [] }],
  "publications": [{ "type": "", "title": "", "venue": "", "year": "", "url": null }],
  "contact": { "heading": "", "note": "", "email": "", "links": [{ "platform": "", "label": "", "url": "" }] }
}

CLIENT INPUT:
[PASTE RESUME TEXT + INTAKE FORM ANSWERS HERE]
```
