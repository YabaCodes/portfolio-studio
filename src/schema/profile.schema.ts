import { z } from 'zod';

export const ThemePresetSchema = z.enum([
  'cad-blueprint',
  'obsidian-systems',
  'dev-terminal',
  'editorial-executive',
  'split-dossier',
  'campus-bento',
  'academic-notebook',
  'medical-clinical',
  'aviation-pilot',
  'aviation-supply',
  'aviation-hangar',
  'aviation-cabin',
]);

export const ThemePaletteSchema = z.enum([
  'surgical-teal',
  'clinical-cobalt',
  'cardiology-crimson',
  'academic-indigo',
]);

export const SectionKeySchema = z.enum([
  'hero',
  'metrics',
  'about',
  'experience',
  'projects',
  'competencies',
  'testimonials',
  'education',
  'publications',
  'contact',
]);

export const LinkSchema = z.object({
  label: z.string().min(1),
  url: z.string().min(1),
});

export const SocialLinkSchema = z.object({
  platform: z.string().min(1),
  label: z.string().min(1),
  url: z.string().min(1),
});

export const ProfileSchema = z.object({
  schemaVersion: z.literal('1.0'),
  theme: z.object({
    preset: ThemePresetSchema,
    mode: z.enum(['light', 'dark']).default('light'),
    palette: ThemePaletteSchema.nullable().optional(),
    accentColor: z
      .string()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'accentColor must be a 6-digit hex code like #0284C7')
      .nullable()
      .optional(),
    sectionOrder: z.array(SectionKeySchema).min(1),
  }),
  seo: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    domain: z.string().optional().default(''),
    ogImage: z.string().nullable().optional(),
  }),
  profile: z.object({
    name: z.string().min(1),
    nativeName: z.string().nullable().optional(),
    monogram: z.string().min(1).max(3),
    role: z.string().min(1),
    tagline: z.string().min(1),
    location: z.string().min(1),
    avatarUrl: z.string().nullable().optional(),
    resumeUrl: z.string().nullable().optional(),
    availability: z
      .object({
        show: z.boolean().default(false),
        label: z.string().default(''),
        tone: z.enum(['emerald', 'blue', 'amber', 'cyan']).default('emerald'),
      })
      .optional(),
    summary: z.array(z.string().min(1)).default([]),
  }),
  metrics: z
    .array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
        sublabel: z.string().optional().default(''),
      }),
    )
    .default([]),
  experience: z
    .array(
      z.object({
        role: z.string().min(1),
        organization: z.string().min(1),
        location: z.string().optional().default(''),
        period: z.string().min(1),
        summary: z.string().optional().default(''),
        highlights: z.array(z.string().min(1)).default([]),
        tags: z.array(z.string().min(1)).default([]),
      }),
    )
    .default([]),
  projects: z
    .array(
      z.object({
        title: z.string().min(1),
        role: z.string().optional().default(''),
        period: z.string().optional().default(''),
        stage: z.string().optional().default(''),
        summary: z.string().min(1),
        impact: z.string().optional().default(''),
        image: z.string().nullable().optional(),
        imageFit: z.enum(['cover', 'contain']).default('cover'),
        confidential: z.boolean().default(false),
        highlightStat: z.string().nullable().optional(),
        tags: z.array(z.string().min(1)).default([]),
        links: z.array(LinkSchema).default([]),
      }),
    )
    .default([]),
  competencies: z
    .array(
      z.object({
        group: z.string().min(1),
        items: z.array(z.string().min(1)).min(1),
      }),
    )
    .default([]),
  education: z
    .array(
      z.object({
        degree: z.string().min(1),
        institution: z.string().min(1),
        period: z.string().min(1),
        gpa: z.string().nullable().optional(),
        focus: z.string().nullable().optional(),
        coursework: z.array(z.string().min(1)).default([]),
      }),
    )
    .default([]),
  publications: z
    .array(
      z.object({
        type: z.string().min(1),
        title: z.string().min(1),
        venue: z.string().min(1),
        year: z.string().min(1),
        summary: z.string().nullable().optional(),
        featured: z.boolean().default(false),
        url: z.string().nullable().optional(),
        links: z.array(LinkSchema).default([]),
      }),
    )
    .default([]),
  testimonials: z
    .array(
      z.object({
        quote: z.string().min(1),
        author: z.string().min(1),
        role: z.string().min(1),
      }),
    )
    .default([]),
  trackRecord: z
    .object({
      heading: z.string().optional(),
      intro: z.string().optional(),
      columns: z
        .array(
          z.object({
            title: z.string().min(1),
            badge: z.string().optional(),
            tone: z.enum(['emerald', 'blue', 'amber', 'rose']).default('emerald'),
            items: z.array(
              z.object({
                count: z.string().optional(),
                text: z.string().min(1),
              }),
            ),
          }),
        )
        .default([]),
    })
    .nullable()
    .optional(),
  workflow: z
    .object({
      heading: z.string().optional(),
      subtitle: z.string().optional(),
      phases: z
        .array(
          z.object({
            id: z.string().min(1),
            code: z.string().min(1),
            shortLabel: z.string().min(1),
            title: z.string().min(1),
            icon: z.string().default('heart'),
            summary: z.string().min(1),
            responsibilities: z.array(z.string().min(1)).default([]),
            deliverables: z.array(z.string().min(1)).default([]),
          }),
        )
        .default([]),
    })
    .nullable()
    .optional(),
  interactiveMap: z
    .object({
      heading: z.string().optional(),
      subtitle: z.string().optional(),
      disclaimer: z.string().optional(),
      kind: z.enum(['anatomical', 'aviation']).default('anatomical'),
      topics: z
        .array(
          z.object({
            id: z.string().min(1),
            number: z.string().min(1),
            label: z.string().min(1),
            region: z.string().min(1),
            title: z.string().min(1),
            description: z.string().min(1),
            roleNote: z.string().min(1),
            linkedPhases: z
              .array(
                z.object({
                  phaseId: z.string().min(1),
                  label: z.string().min(1),
                }),
              )
              .default([]),
          }),
        )
        .default([]),
    })
    .nullable()
    .optional(),
  workingStandards: z
    .object({
      heading: z.string().optional(),
      items: z.array(z.string().min(1)).default([]),
    })
    .nullable()
    .optional(),
  globalFootprint: z
    .object({
      heading: z.string().optional(),
      summary: z.string().optional(),
      locations: z
        .array(
          z.object({
            country: z.string().min(1),
            flag: z.string().min(1),
            role: z.string().min(1),
          }),
        )
        .default([]),
    })
    .nullable()
    .optional(),
  contact: z.object({
    heading: z.string().min(1),
    note: z.string().optional().default(''),
    email: z.string().email(),
    calendarUrl: z.string().nullable().optional(),
    formEndpoint: z.string().nullable().optional(),
    links: z.array(SocialLinkSchema).default([]),
  }),
});

export type PortfolioProfile = z.infer<typeof ProfileSchema>;
export type ThemePreset = z.infer<typeof ThemePresetSchema>;
export type SectionKey = z.infer<typeof SectionKeySchema>;
