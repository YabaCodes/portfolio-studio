# Universal `profile.json` Schema (v1.0)

Every client lives in `clients/<client-slug>/profile.json` (with optional files like `cv.pdf`, `avatar.webp`, or `og-preview.png` inside `clients/<client-slug>/assets/`).  
When `CLIENT=<client-slug>` is built, Astro mounts `clients/<client-slug>/assets/` as the site's root public folder—so `/cv.pdf` and `/avatar.webp` work automatically without ever exposing another client's files.

## Theme Presets & Persona Defaults

| Persona | `theme.preset` | `theme.mode` | Recommended `sectionOrder` |
| :--- | :--- | :--- | :--- |
| **Doctors & Medical Researchers** | `medical-clinical` | `dark` or `light` (live toggle) | `hero → metrics → trackRecord → workflow → interactiveMap → experience → projects → competencies → education → contact` *(palettes: `surgical-teal`, `clinical-cobalt`, `cardiology-crimson`, `academic-indigo`)* |
| **Pilots & Flight Crew** | `aviation-pilot` | ignored | `hero → metrics → experience → projects → competencies → education → contact` |
| **Supply Chain & Logistics Staff** | `aviation-supply` | ignored | `hero → metrics → experience → projects → competencies → education → contact` |
| **Aircraft Technicians & Maintenance Engineers** | `aviation-hangar` | ignored | `hero → metrics → experience → projects → competencies → education → contact` |
| **Cabin Crew & Pursers** | `aviation-cabin` | ignored | `hero → metrics → experience → projects → competencies → education → contact` |
| **Hardware / Process Engineers** | `cad-blueprint` | `dark` or `light` | `hero → metrics → projects → experience → competencies → publications → education → contact` |
| **Software / AI Engineers** | `obsidian-systems` | `dark` | `hero → metrics → projects → experience → competencies → publications → education → contact` |
| **Full-Stack / DevTools Devs** | `dev-terminal` | `dark` | `hero → metrics → about → experience → projects → publications → competencies → education → contact` |
| **Directors / Senior Managers** | `editorial-executive` | `light` | `hero → metrics → about → experience → projects → competencies → education → contact` |
| **Program / Product Managers** | `split-dossier` | `light` | `hero → metrics → experience → projects → competencies → education → contact` |
| **Undergrads / Interns** | `campus-bento` | `light` | `hero → metrics → projects → education → experience → competencies → contact` |
| **Grad Students / Researchers** | `academic-notebook` | `light` | `hero → education → publications → projects → experience → competencies → contact` |

### Accent Color Override
Set `theme.accentColor` to `null` to use the theme's built-in palette, or supply any 6-digit hex code (e.g. `"#B45309"`, `"#0D9488"`, `"#4F46E5"`) to personalize a client's site in seconds.

### Aviation Presets
`aviation-pilot` opens with a scroll-driven take-off scene and follows it with a flight-log career record. `aviation-supply` opens with a scene that follows one spare part from a grounded aircraft's hangar, across a globe, and back, and words the same record for logistics. `aviation-hangar` opens with a hangar check, from the lights coming on to the aircraft's release to service, and words the record for maintenance. `aviation-cabin` opens with a cabin being prepared for departure, from the lights coming up to the view pushing through a window into the sky, and words the record for cabin crew. All four read the same `profile.json`, with these differences from the other themes:

- `theme.mode` is ignored. The scene is one visual world that moves from night to daylight, so there is no light/dark switch.
- There is no contact form. `contact.formEndpoint` and `contact.calendarUrl` are ignored; the contact panel lists `contact.links`, `contact.email` and `contact.note`.
- `theme.accentColor: null` uses the family's amber (`#FFB23E`).
- `theme.sectionOrder` orders the log blocks `metrics`, `experience`, `projects`, `competencies`, `education` and `contact`. Other section names (`about`, `testimonials`, `publications`) are skipped, and a block with no data is left out.
- The identity card (a boarding pass for the pilot, a parts order for supply chain, a task card for the technician, a crew ID for cabin crew) shows `profile.name`, `profile.role` and `profile.location`, a From/To pair (Origin/Destination on the parts order, Started as/Now on the task card, Joined as/Now on the crew ID) built from the oldest and newest `experience` entries (role and the first four-digit year in `period`; shown only when there are at least two entries), and the first two `metrics`.
- The first four `metrics` are drawn as dials and any others are listed as a plain row. `experience` entries are numbered from the oldest: `WPT 01` for the pilot, `LEG 01` for supply chain, `TASK 01` for the technician, `DUTY 01` for cabin crew.
- The scene closes on `profile.tagline` and the first paragraph of `profile.summary`.
- `profile.availability.label` is printed on the card's tear-off strip when `availability.show` is `true` (the sample profiles use it to say "Sample profile").
- In the `aviation-supply` scene the globe is decorative: it is a ball of dots with no real continents, and the route, the `SUPPLIER` and `HUB` stops and the lines around them are the same for every profile. The only profile text on it is the home label, which is `profile.location` in capitals, cut to 24 characters with an ellipsis if longer, or `HOME BASE` when the location is blank. The tracker steps, the countdown and the `PART REQUIRED` / `FITTED` label are also fixed scenery.
- In the `aviation-hangar` scene the release stamp is signed with `profile.name` (`Signed · <name>`); a long name wraps inside the stamp. Everything else in the scene is the same for every profile: the four inspection panels (`ENGINE`, `HYDRAULICS`, `NOSE GEAR`, `AVIONICS`), the tracker's steps (`Aircraft in`, `Lights on`, the panel names, `Sign-off`, `Released`) and its `Tasks n/4` count, the words `Released to service` and `Signed`, and the hint `Scroll to start the check`. The panels do not stand for the person's own licences or ratings; list those in `competencies`.
- In the `aviation-cabin` scene nothing but the identity card and the closing words comes from the profile. The cabin is the same for every profile: 17 seat rows, the tracker's steps (`Pre-flight`, `Cabin ready`, `Boarding`, `Doors armed`, `Airborne`) and its `Rows boarded n/17` count, the door's `EXIT` sign and its `DISARMED` / `ARMED` indicator, the words `Airborne, cabin secure`, and the hint `Scroll to prepare the cabin`. `theme.accentColor` colours the headrest covers, the lit seatbelt signs and the tracker; the door indicator keeps its own amber and green.
- **Not shown by aviation presets (v1):** `profile.summary` paragraphs after the first, `profile.nativeName`, `profile.avatarUrl`, `profile.resumeUrl`, `metrics[].sublabel`, `contact.heading`, project `image`, `highlightStat` and `confidential`, and the `about`, `testimonials`, `publications`, `trackRecord`, `workflow`, `interactiveMap`, `workingStandards` and `globalFootprint` blocks. Put anything a reader must see in the fields listed above.
- On a screen under 480px tall (a phone on its side), with reduced motion on, with JavaScript off, and in print, the scene does not play: the page shows the first frame (or a plain header in print) followed by the log. For `aviation-hangar` that frame is the hangar with its lights on, and for `aviation-cabin` the cabin with its lights on, not the dark opening of the playing scene.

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
