# Deployment & Client Delivery SOP

Standard operating procedure for deploying your public showcase and managing 10–30+ client sites with **$0 hosting cost** on **Cloudflare Pages**.

---

## 0. Instant Preview on GitHub Pages *(Included via GitHub Actions)*

This repo includes `.github/workflows/deploy-pages.yml`:
- **On every Pull Request:** GitHub Actions automatically validates and builds all 3 demo clients (`_demo-engineer`, `_demo-manager`, `_demo-student`) plus the `_showcase` catalog so you get a green CI check before merging.
- **On merge to `main`:** Automatically deploys the live showcase to **`https://yabacodes.github.io/portfolio-studio/`** (with subpath routing handled via `BASE_PATH=/portfolio-studio`).
- **Unlisted Client Previews (All 6 Themes Automatically!):** Any non-demo client folder under `clients/<slug>/` is automatically published as a clean, bar-free preview at:
  - Default theme: **`https://yabacodes.github.io/portfolio-studio/preview/<slug>/`**
  - Compare any other theme on the same `profile.json`: **`https://yabacodes.github.io/portfolio-studio/preview/<slug>/<theme-preset>/`** (e.g., `/split-dossier/`, `/academic-notebook/`, `/editorial-executive/`, `/campus-bento/`, `/obsidian-systems/`, `/cad-blueprint/`).

**One-time GitHub setting:** Open **Settings → Pages → Build and deployment → Source** and set it to **GitHub Actions**.

---

## 1. Deploy Your Public Showcase Catalog on Cloudflare Pages *(Optional Custom Domain)*

1. Push `portfolio-studio` to `https://github.com/YabaCodes/portfolio-studio`.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select `YabaCodes/portfolio-studio`.
3. Configure build settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variable:** `CLIENT=_showcase`
4. Deploy! You now have a live shareable catalog (`portfolio-studio.pages.dev` or a custom subdomain like `studio.yeabsramekdim.com`) with interactive previews at `/demo/engineer-dark`, `/demo/engineer-light`, `/demo/manager`, and `/demo/student`.

---

## 2. Model A: Managed Client Deployment *(Default — Managers & Students)*

1. **Scaffold client folder:**
   ```bash
   npm run new-client -- maya-lin --preset=editorial-executive
   ```
2. **Populate & validate:**
   - Replace `clients/maya-lin/profile.json` using the intake form + AI prompt.
   - Drop optional `cv.pdf`, `avatar.webp`, or `og-preview.png` into `clients/maya-lin/assets/` (reference them as `"/cv.pdf"`, `"/avatar.webp"`, `"/og-preview.png"`).
   - Run `npm run validate -- maya-lin` and inspect locally via `CLIENT=maya-lin npm run dev`.
3. **Commit & push** `clients/maya-lin/` to GitHub.
4. **Create Cloudflare Pages project for the client:**
   - Connect the same `YabaCodes/portfolio-studio` repo.
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variable:** `CLIENT=maya-lin`
   - **Build watch paths (important!):** Include `clients/maya-lin/*` and `src/*` so editing another client does not trigger unnecessary rebuilds.
5. **Send preview link** (`maya-lin.pages.dev`) for sign-off.
6. **Connect custom domain (if purchased):**
   - In Cloudflare Pages → **Custom domains** → add `mayalin.co`.
   - Have the client add the DNS `CNAME` record in their own registrar account (SSL provisions automatically in ~2 minutes).

---

## 3. Model B: Standalone Repo Handoff *(Paid Add-On — Tech-Savvy Engineers)*

When an engineer wants full code ownership to edit `profile.json` themselves:

1. Validate their profile:
   ```bash
   npm run validate -- daniel-sato
   ```
2. Export a clean standalone bundle (excludes all other clients and demo routes):
   ```bash
   npm run export-client -- daniel-sato
   ```
3. Initialize git inside `exports/daniel-sato/`, push to a new repo under their GitHub (or transfer ownership), and connect their Cloudflare Pages / GitHub Pages.
4. Delete `exports/daniel-sato/` locally once verified.

---

## 4. Client Tracker Columns *(Google Sheets / Notion)*

Track every order in one simple table:
`Client Name | Slug | Persona | Theme Preset | Domain | Model (Managed/Handoff) | Tier & Amount | Status | Free Edits Left | Referred By`
