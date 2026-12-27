import type { PortfolioProfile } from '../../../schema/profile.schema';

/** The blocks the shared career log can render, in no particular order. */
export type LogBlock = 'metrics' | 'experience' | 'projects' | 'competencies' | 'education' | 'contact';

const LOG_BLOCKS: readonly LogBlock[] = ['metrics', 'experience', 'projects', 'competencies', 'education', 'contact'];

function isLogBlock(name: string): name is LogBlock {
  return (LOG_BLOCKS as readonly string[]).includes(name);
}

/**
 * Pairs each experience entry with a generated waypoint code. Input and output
 * are newest first; the oldest role is `WPT 01` and the codes count up from there.
 */
export function buildWaypoints<T>(experience: T[]): { code: string; entry: T }[] {
  const total = experience.length;
  return experience.map((entry, index) => ({
    code: `WPT ${String(total - index).padStart(2, '0')}`,
    entry,
  }));
}

/** The first four metrics go on dials; any others are listed as a plain row. */
export function splitMetrics<T>(metrics: T[]): { dials: T[]; rest: T[] } {
  return { dials: metrics.slice(0, 4), rest: metrics.slice(4) };
}

function hasData(block: LogBlock, profile: PortfolioProfile): boolean {
  // Contact always has an email address, so it is never empty.
  return block === 'contact' || profile[block].length > 0;
}

/**
 * The log blocks to render, in `theme.sectionOrder` order. Sections this
 * family does not render (hero, about, testimonials, publications) are skipped,
 * and so is any block the profile has no data for.
 */
export function logBlocks(sectionOrder: string[], profile: PortfolioProfile): LogBlock[] {
  const blocks: LogBlock[] = [];
  for (const name of sectionOrder) {
    if (isLogBlock(name) && !blocks.includes(name) && hasData(name, profile)) blocks.push(name);
  }
  return blocks;
}

/** Readable text for a contact link: the address without its scheme, `www.` or trailing slash. */
export function linkText(url: string): string {
  return url
    .replace(/^(?:https?:\/\/|mailto:|tel:)/i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}

/**
 * Font size, in dial units, for a metric value drawn inside a dial. The dial
 * leaves about 76 units of width; short values use the full 26, longer ones
 * shrink to fit, and nothing goes below 11.
 */
export function dialValueSize(value: string): number {
  const fit = Math.floor((76 / (0.6 * Math.max(value.length, 1))) * 10) / 10;
  return Math.max(11, Math.min(26, fit));
}
