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
  label: string;
  audience: string;
  themeName: string;
  modeOverride?: 'dark' | 'light';
  blurb: string;
}

export const SHOWCASE_DEMOS: DemoShowcaseItem[] = [
  {
    slug: 'engineer-dark',
    clientSlug: '_demo-engineer',
    label: 'Engineer (Dark Blueprint)',
    audience: 'Hardware, Process & Systems Engineers',
    themeName: 'CAD Blueprint — Dark Navy',
    modeOverride: 'dark',
    blurb: 'Technical drafting-grid layout with spec-sheet KPIs, lifecycle stages, and patent/IP highlights.',
  },
  {
    slug: 'engineer-light',
    clientSlug: '_demo-engineer',
    label: 'Engineer (Light Blueprint)',
    audience: 'Hardware, Process & Systems Engineers',
    themeName: 'CAD Blueprint — Graph Paper',
    modeOverride: 'light',
    blurb: 'Crisp engineering graph-paper variation for clean daylight readability and effortless printing.',
  },
  {
    slug: 'manager',
    clientSlug: '_demo-manager',
    label: 'Manager (Editorial)',
    audience: 'Managers, Directors & Operations Leads',
    themeName: 'Editorial Executive — Warm Serif',
    modeOverride: 'light',
    blurb: 'Magazine-grade serif typography with an executive scope strip and print-ready bio stylesheet.',
  },
  {
    slug: 'student',
    clientSlug: '_demo-student',
    label: 'Student (Bento Grid)',
    audience: 'Students, Interns & New Grads',
    themeName: 'Campus Bento — Modern Grid',
    modeOverride: 'light',
    blurb: 'Modular card layout spotlighting capstone projects, coursework, GPA, and live internship availability.',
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
