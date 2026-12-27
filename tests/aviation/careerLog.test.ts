import { describe, expect, it } from 'vitest';
import { buildWaypoints, logBlocks, splitMetrics } from '../../src/packs/aviation/lib/careerLog';
import { getHeadings } from '../../src/packs/aviation/lib/headings';

describe('buildWaypoints', () => {
  it('numbers from the oldest role', () => {
    const w = buildWaypoints(['new', 'mid', 'old']);
    expect(w.map((x) => x.code)).toEqual(['WPT 03', 'WPT 02', 'WPT 01']);
    expect(w[0].entry).toBe('new');
  });
  it('handles none', () => expect(buildWaypoints([])).toEqual([]));
});

describe('splitMetrics', () => {
  it('puts the first four on dials', () => {
    const s = splitMetrics([1, 2, 3, 4, 5, 6]);
    expect(s.dials).toEqual([1, 2, 3, 4]);
    expect(s.rest).toEqual([5, 6]);
  });
  it('handles none', () => expect(splitMetrics([])).toEqual({ dials: [], rest: [] }));
});

describe('logBlocks', () => {
  const profile = {
    metrics: [{}], experience: [{}], projects: [], competencies: [{}], education: [{}],
    contact: { email: 'a@example.com', links: [] },
  } as any;
  it('follows sectionOrder and skips unknown, hero and empty blocks', () => {
    expect(logBlocks(['hero', 'about', 'experience', 'testimonials', 'projects', 'metrics', 'publications', 'contact'], profile))
      .toEqual(['experience', 'metrics', 'contact']);
  });
  it('omits metrics when there are none', () => {
    expect(logBlocks(['metrics', 'contact'], { ...profile, metrics: [] })).toEqual(['contact']);
  });
});

describe('getHeadings', () => {
  it('returns pilot wording', () => {
    const h = getHeadings('aviation-pilot');
    expect(h.eyebrow.experience).toBe('Route flown');
    expect(h.title.contact).toBe('Get in touch');
    expect(h.cardTitle).toBe('Boarding pass');
  });
});
