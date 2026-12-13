# Client Onboarding Guide

Fast 5-minute intake flow + AI prompt to convert any friend's resume into a ready-to-deploy `profile.json`.

---


## Set up the hosted intake in Tally

1. Create a form named **Request your portfolio preview** in the studio's Tally workspace.
2. Add three lowercase hidden fields named `tier`, `theme`, and `accent`. These record what the visitor selected in the catalog. Use optional **Package or theme changes** text for overrides and confirm the final package before quoting. Treat the URL values as preferences.
3. Add required fields for **Name**, **Reply email**, and **Target role or audience**. Add an optional professional link, a **Featured work** field for contribution, outcome, and what can be shown publicly, and a single optional PDF upload named **Current CV**. Provide a **Career summary** text field for visitors who skip the upload.
4. Tell visitors the CV is used to prepare their private preview. Ask for separate approval before including any downloadable CV on the public site. Keep uploads in Tally's Submissions dashboard and avoid syncing file URLs to shared tools since exported URLs can grant access to anyone who has the link. Define a deletion schedule for source CVs and state it in the form.
5. Set the thank-you screen to **Request received. We’ll email you if we need more details. Your first preview is due within 48 hours once we have complete intake.** Enable owner notifications in Tally for incoming requests.
6. Publish the form and paste its share URL into `STUDIO_CONFIG.intakeFormUrl` in `src/lib/studioConfig.ts`. Storefront links open the hosted form once this is configured. The existing brief remains the fallback when the URL is empty.
7. Verify the general request, a pricing-card request, and a demo request with a custom accent. In Tally Submissions, confirm that the pricing card sends `tier` and the demo sends all three values. Try resetting the accent, sending a dummy PDF, and submitting with only the career summary. Use synthetic data for these checks.

See [Tally hidden fields](https://tally.so/help/hidden-fields) and [Tally file uploads](https://tally.so/help/file-uploads).


## 1. 5-Minute Client Intake Form *(Google Forms / Tally / Notion)*

### Section A — Style & Setup
1. **Your Name & Role Title** *(Short text — e.g. "Daniel Sato — Senior Process Engineer" or "Jordan Park — B.S. ECE '27")*
2. **Which template style do you prefer?** *(Multiple choice)*
   - `CAD Blueprint (Dark Navy)` — Best for Hardware / Process / Mechanical Engineers
   - `CAD Blueprint (Light Graph Paper)` — Best for Hardware / Process Engineers
   - `Obsidian Systems (Dark Minimal)` — Best for Software / AI / Infrastructure Engineers
   - `Dev Terminal (Neovim TUI)` — Best for Full-Stack, DevOps & CLI Developers
   - `Editorial Executive (Warm Serif)` — Best for Managers, Directors & Operations Leads
   - `Split Executive Dossier (Fixed Sidebar)` — Best for Program / Product Managers & Job Seekers
   - `Campus Bento (Modern Grid)` — Best for Undergrads, Interns & Early Career
   - `Clean Academic Notebook` — Best for Grad Students, Ph.D. & Researchers
   - `Not sure — recommend one for me`
3. **Preferred Accent Color (Optional)** *(Short text — e.g. "Keep default", "Deep Forest Green", "Cobalt Blue")*
4. **Domain Preference** *(Multiple choice)*
   - Free subdomain (`yourname.pages.dev`)
   - I already own / will buy a custom domain *(list domain if known)*

### Section B — Source Material
5. **Upload Your Current Resume / CV (PDF)** *(File upload — also used for the site's Download CV button if desired)*
6. **LinkedIn Profile URL** *(URL)*
7. **Other Links to Display** *(Paragraph — GitHub, Google Scholar, Email to display publicly)*
8. **Optional Headshot Photo** *(File upload — leave blank to use a styled monogram badge)*

### Section C — Personal Positioning
9. **One-Line Tagline (4–10 words)** *(Leave blank if you want me to draft it)*
10. **3 Numbers / Highlights You're Most Proud Of** *(e.g. "160 ppm output, $8M CapEx, 12+ programs" or "3.92 GPA, 1st place robotics, 4 PCB builds")*
11. **Availability / Status Banner (Optional)** *(e.g. "Seeking Summer 2027 Internship", "Open to Advisory", or "None")*
12. **Top 2–3 Projects or Achievements to Spotlight** *(Which ones matter most so we feature them first)*

---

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
