# Portfolio Studio

Multi-theme static portfolio engine built with **Astro 5 + Tailwind CSS v4 + TypeScript + Zod**.  
One universal `profile.json` schema powers distinct, audience-tailored portfolio designs for **Engineers**, **Managers**, and **Students**—deployed statically at $0 hosting cost.

## 12 Themes Included (13 Live Demos)

| Theme Preset | Target Audience | Modes & Aesthetic |
| :--- | :--- | :--- |
| `medical-clinical` | Physicians, Residents & Medical Researchers | Light/Dark clinical grid, 4 medical palettes, sticky 8-phase Care Pathway stepper, clickable bold Anatomical Systems SVG map |
| `aviation-pilot` | Pilots and flight crew | Scroll-driven take-off scene from gate to cruise, then a flight-log career record with instrument dials and numbered waypoints. `theme.mode` is ignored and there is no contact form |
| `aviation-supply` | Supply chain, logistics and procurement staff | Scroll-driven scene that follows one spare part from a grounded aircraft's hangar, across a dotted globe, and back, then a logistics-worded career record. `theme.mode` is ignored and there is no contact form |
| `aviation-hangar` | Aircraft technicians and maintenance engineers | Scroll-driven hangar check: the lights come on, four panels are inspected and closed, a release stamp is signed with the person's name, and the aircraft is towed out at dawn, then a maintenance-worded career record. `theme.mode` is ignored and there is no contact form |
| `aviation-cabin` | Cabin crew and pursers | Scroll-driven cabin preparation: the lights come up, passengers board as bins close and shades rise, the door is armed, and the view pushes through a window into the sky, then a crew-worded career record. `theme.mode` is ignored and there is no contact form |
| `cad-blueprint` | Hardware, Process, Robotics & Systems Engineers | **Dark Navy** (`dark`) or **Graph Paper** (`light`) technical spec layout |
| `obsidian-systems` | Software, AI/ML & Infrastructure Engineers | Quiet-luxury obsidian dark mode, spotlight glow, monospace tech tags |
| `dev-terminal` | Full-Stack, DevOps & CLI Developers | Tokyo Night Neovim / tiling-WM aesthetic, `const` bio, collapsible TUI panels, Vim `j`/`k` scroll |
| `editorial-executive` | Directors, Managers & Operations Leads | Warm alabaster paper, editorial serif headlines, executive scope strip, print-ready bio PDF |
| `split-dossier` | Technical Program Managers & Hiring Leads | Pinned dark-slate left rail + scrollable experience timeline + 1-click PDF dossier print |
| `campus-bento` | Undergrads, Interns & Early-Career Builders | Modular rounded Bento tiles, live availability pill, coursework & capstone project cards |
| `academic-notebook` | Grad Students, Ph.D. & Lab Researchers | Crisp scholarly paper, numbered publications, open benchmarks, coursework & print CV |

## Quick Start

```bash
npm install

# Preview the public multi-theme showcase catalog
npm run dev:showcase

# Or preview individual demo personas directly
npm run dev:engineer
npm run dev:manager
npm run dev:student
npm run dev:pilot
npm run dev:supply
npm run dev:technician
npm run dev:cabin

# Unit tests, and a check of a built aviation page
npm test
CLIENT=_demo-pilot npm run build && npm run check:aviation
CLIENT=_demo-supply npm run build && npm run check:aviation -- _demo-supply
CLIENT=_demo-technician npm run build && npm run check:aviation -- _demo-technician
CLIENT=_demo-cabin npm run build && npm run check:aviation -- _demo-cabin
```

## Managing Clients

```bash
# 1. Create a new client folder from a flagship preset
npm run new-client -- jane-doe --preset=campus-bento

# 2. Edit clients/jane-doe/profile.json (and add optional cv.pdf / avatar.webp in clients/jane-doe/assets/)

# 3. Validate schema & visual guardrails
npm run validate -- jane-doe

# 4. Preview locally
CLIENT=jane-doe npm run dev

# 5. Build static site for deployment
CLIENT=jane-doe npm run build

# Optional: Export a clean standalone repo for clients who buy code ownership
npm run export-client -- jane-doe
```

## Storefront Settings

Edit `src/lib/studioConfig.ts` anytime to customize your public storefront:
- `intakeFormUrl`: Paste a Google Form or Tally URL to route all `"Request [Tier]"` buttons directly to your form (otherwise they open the built-in `/order` brief builder).
- `contactEmail` / `directMessageUrl`: Optionally add a public studio email or WhatsApp/LinkedIn DM link for 1-click submissions.

## Documentation

- [`docs/SCHEMA.md`](docs/SCHEMA.md) — Universal `profile.json` specification, persona defaults, and content guardrails
- [`docs/CLIENT_ONBOARDING.md`](docs/CLIENT_ONBOARDING.md) — 5-minute Client Intake Form + Resume-to-`profile.json` AI prompt
- [`docs/PRICING_AND_OUTREACH.md`](docs/PRICING_AND_OUTREACH.md) — 3-tier pricing menu, policies, and DM/LinkedIn outreach scripts
- [`docs/DEPLOYMENT_SOP.md`](docs/DEPLOYMENT_SOP.md) — Cloudflare Pages Managed multi-site & Standalone Handoff deployment SOP

## Repository Layout

```text
portfolio-studio/
├── clients/               # One self-contained folder per client (+ 3 built-in demos)
├── docs/                  # Business, schema, onboarding, and deployment docs
├── public/                # Default fallback favicon
├── scripts/               # CLI helpers (new-client, validate-client, export-client)
└── src/
    ├── components/        # BaseLayout (SEO/OG/Fonts) & ShowcaseLanding
    ├── lib/               # Client loader & showcase demo registry
    ├── pages/             # index.astro (active client/showcase) & demo/[slug].astro
    ├── schema/            # Zod schema & TypeScript types
    ├── styles/            # Tailwind v4 + blueprint grid + print-to-PDF CSS
    └── themes/            # Isolated theme renderers (CadBlueprint, EditorialExecutive, CampusBento)
```
