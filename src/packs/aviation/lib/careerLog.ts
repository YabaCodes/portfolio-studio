import type { PortfolioProfile } from '../../../schema/profile.schema';

/** The blocks the shared career log can render, in no particular order. */
export type LogBlock = 'metrics' | 'experience' | 'projects' | 'competencies' | 'education' | 'contact';

const LOG_BLOCKS: readonly LogBlock[] = ['metrics', 'experience', 'projects', 'competencies', 'education', 'contact'];

function isLogBlock(name: string): name is LogBlock {
  return (LOG_BLOCKS as readonly string[]).includes(name);
}

/**
 * Pairs each experience entry with a generated code. Input and output are
 * newest first; the oldest role is `WPT 01` and the codes count up from there.
 * Each preset sets its own prefix (`WPT` for pilots, `LEG` for supply chain).
 */
export function buildWaypoints<T>(experience: T[], prefix = 'WPT'): { code: string; entry: T }[] {
  const total = experience.length;
  return experience.map((entry, index) => ({
    code: `${prefix} ${String(total - index).padStart(2, '0')}`,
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
 * Estimated width of a metric value in ems, for the dial's display face
 * (Archivo 800 at 112% width): digits and letters are wide, punctuation and
 * spaces narrow, and a percent sign wider than a digit.
 */
export function dialValueWidth(value: string): number {
  let ems = 0;
  for (const char of value) {
    if (" ,.:;'".includes(char)) ems += 0.32;
    else if ('%MWmw'.includes(char)) ems += 1;
    else ems += 0.7;
  }
  return ems;
}

/** Width in dial units that a value may take: it has to clear the quarter ticks. */
export const DIAL_VALUE_ROOM = 76;

/**
 * Font size, in dial units, for a metric value drawn inside a dial. Short
 * values use the full 26, longer ones shrink to fit the room between the
 * ticks, and nothing goes below 11.
 */
export function dialValueSize(value: string): number {
  const fit = Math.floor((DIAL_VALUE_ROOM / Math.max(dialValueWidth(value), 0.32)) * 10) / 10;
  return Math.max(11, Math.min(26, fit));
}
