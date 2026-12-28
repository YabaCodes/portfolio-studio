import fs from 'node:fs';
import path from 'node:path';
import { ProfileSchema, type PortfolioProfile } from '../schema/profile.schema';

const CLIENTS_ROOT = path.resolve(process.cwd(), 'clients');

export function getActiveClientSlug(): string {
  return process.env.CLIENT || '_demo-engineer';
}

export function isShowcaseMode(): boolean {
  return getActiveClientSlug() === '_showcase';
}

export function listClientPreviewSlugs(): string[] {
  if (!fs.existsSync(CLIENTS_ROOT)) return [];
  return fs
    .readdirSync(CLIENTS_ROOT, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        !entry.name.startsWith('_') &&
        fs.existsSync(path.join(CLIENTS_ROOT, entry.name, 'profile.json')),
    )
    .map((entry) => entry.name)
    .sort();
}

export function loadClientProfile(slug: string): PortfolioProfile {
  const filePath = path.join(CLIENTS_ROOT, slug, 'profile.json');
  if (!fs.existsSync(filePath)) {
    throw new Error(
      `[Portfolio Studio] Missing client profile at "${filePath}". ` +
        `Check your CLIENT env var (currently "${slug}") or run "npm run new-client -- ${slug}".`,
    );
  }
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  const parsed = ProfileSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`[Portfolio Studio] Invalid profile.json for "${slug}":\n${details}`);
  }
  return parsed.data;
}

export interface DemoShowcaseItem {
  slug: string;
  clientSlug: string;
  category: 'Medical & Healthcare' | 'Aviation' | 'Engineers' | 'Managers' | 'Students & Researchers';
  label: string;
  audience: string;
  themeName: string;
  modeOverride?: 'dark' | 'light';
  blurb: string;
}

export const SHOWCASE_DEMOS: DemoShowcaseItem[] = [
  {
    slug: 'medical-clinical',
    clientSlug: 'tinsae-mekdim',
    category: 'Medical & Healthcare',
    label: 'Medical Clinical (Flagship)',
    audience: 'Physicians, Residents & Medical Researchers',
    themeName: 'Medical Clinical — Interactive Anatomy',
    blurb: 'Light/Dark clinical grid, sticky 8-phase Care & Research Pathway stepper, and clickable bold Anatomical Systems SVG map.',
  },
  {
    slug: 'aviation-pilot',
    clientSlug: '_demo-pilot',
    category: 'Aviation',
    label: 'Aviation: Pilot',
    audience: 'Pilots and flight crew',
    themeName: 'Aviation Pilot: Take-off',
    blurb: 'Scroll-driven take-off from gate to cruise, then a flight-log career record.',
  },
  {
    slug: 'aviation-supply',
    clientSlug: '_demo-supply',
    category: 'Aviation',
    label: 'Aviation: Supply chain',
    audience: 'Supply chain, logistics and procurement staff',
    themeName: 'Aviation Supply Chain: Part journey',
    blurb: 'A spare part travels the globe to a grounded aircraft, then a logistics-worded career record.',
  },
  {
    slug: 'aviation-hangar',
    clientSlug: '_demo-technician',
    category: 'Aviation',
    label: 'Aviation: Technician',
    audience: 'Aircraft technicians and maintenance engineers',
    themeName: 'Aviation Technician: Hangar check',
    blurb: 'A hangar check from lights-on to release to service, then a maintenance-worded career record.',
  },
  {
    slug: 'aviation-cabin',
    clientSlug: '_demo-cabin',
    category: 'Aviation',
    label: 'Aviation: Cabin crew',
    audience: 'Cabin crew and pursers',
    themeName: 'Aviation Cabin Crew: Departure',
    blurb: 'A cabin prepared for departure, from lights-up to airborne, then a crew-worded career record.',
  },
  {
    slug: 'engineer-dark',
    clientSlug: '_demo-engineer',
    category: 'Engineers',
    label: 'CAD Blueprint (Dark)',
    audience: 'Hardware, Process & Systems Engineers',
    themeName: 'CAD Blueprint — Dark Navy',
    modeOverride: 'dark',
    blurb: 'Technical drafting-grid layout with spec-sheet KPIs, lifecycle stages, and patent/IP highlights.',
  },
  {
    slug: 'engineer-light',
    clientSlug: '_demo-engineer',
    category: 'Engineers',
    label: 'CAD Blueprint (Light)',
    audience: 'Hardware, Process & Systems Engineers',
    themeName: 'CAD Blueprint — Graph Paper',
    modeOverride: 'light',
    blurb: 'Crisp engineering graph-paper variation for clean daylight readability and effortless printing.',
  },
  {
    slug: 'engineer-obsidian',
    clientSlug: '_demo-software',
    category: 'Engineers',
    label: 'Obsidian Systems',
    audience: 'Software, AI/ML & Infrastructure Engineers',
    themeName: 'Obsidian Systems — Dark Minimal',
    modeOverride: 'dark',
    blurb: 'Quiet-luxury dark obsidian aesthetic with subtle spotlight glow, monospace tech tags, and open-source highlights.',
  },
  {
    slug: 'engineer-terminal',
    clientSlug: '_demo-terminal',
    category: 'Engineers',
    label: 'Dev Terminal',
    audience: 'Full-Stack, DevOps & CLI Developers',
    themeName: 'Dev Terminal — Neovim TUI',
    modeOverride: 'dark',
    blurb: 'Tokyo Night terminal & tiling-WM aesthetic with syntax-highlighted bio, collapsible panels, and Vim j/k scrolling.',
  },
  {
    slug: 'manager',
    clientSlug: '_demo-manager',
    category: 'Managers',
    label: 'Editorial Executive',
    audience: 'Directors, Managers & Operations Leads',
    themeName: 'Editorial Executive — Warm Serif',
    modeOverride: 'light',
    blurb: 'Magazine-grade serif typography with an executive scope strip and print-ready bio stylesheet.',
  },
  {
    slug: 'manager-dossier',
    clientSlug: '_demo-pm',
    category: 'Managers',
    label: 'Split Dossier',
    audience: 'Technical Program Managers & Hiring Leads',
    themeName: 'Split Executive Dossier — Fixed Rail',
    modeOverride: 'light',
    blurb: 'Pinned left identity & contact rail paired with a scannable experience timeline and 1-click PDF dossier print.',
  },
  {
    slug: 'student',
    clientSlug: '_demo-student',
    category: 'Students & Researchers',
    label: 'Campus Bento',
    audience: 'Undergrads, Interns & New Grads',
    themeName: 'Campus Bento — Modern Grid',
    modeOverride: 'light',
    blurb: 'Modular card layout spotlighting capstone projects, coursework, GPA, and live internship availability.',
  },
  {
    slug: 'student-academic',
    clientSlug: '_demo-researcher',
    category: 'Students & Researchers',
    label: 'Academic Notebook',
    audience: 'Grad Students, Ph.D. & Lab Researchers',
    themeName: 'Clean Academic Notebook',
    modeOverride: 'light',
    blurb: 'Scholarly serif & monospace layout featuring numbered publications, open benchmarks, coursework, and print CV.',
  },
];

export function loadDemoProfile(demoSlug: string): {
  meta: DemoShowcaseItem;
  profile: PortfolioProfile;
} {
  const meta = SHOWCASE_DEMOS.find((d) => d.slug === demoSlug);
  if (!meta) {
    throw new Error(`[Portfolio Studio] Unknown demo slug "${demoSlug}".`);
  }
  const profile = loadClientProfile(meta.clientSlug);
  if (meta.modeOverride) {
    return {
      meta,
      profile: {
        ...profile,
        theme: { ...profile.theme, mode: meta.modeOverride },
      },
    };
  }
  return { meta, profile };
}
