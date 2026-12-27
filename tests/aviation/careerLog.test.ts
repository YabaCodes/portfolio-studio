import { describe, expect, it } from 'vitest';
import { buildWaypoints, dialValueSize, linkText, logBlocks, splitMetrics } from '../../src/packs/aviation/lib/careerLog';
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

describe('linkText', () => {
  it('shows a web address without its scheme, www or trailing slash', () => {
    expect(linkText('https://www.linkedin.com/in/sample-profile/')).toBe('linkedin.com/in/sample-profile');
    expect(linkText('http://example.com')).toBe('example.com');
  });
  it('shows the address or number of mailto and tel links', () => {
    expect(linkText('mailto:liya@example.com')).toBe('liya@example.com');
    expect(linkText('tel:+251900000000')).toBe('+251900000000');
  });
  it('leaves anything else as written', () => {
    expect(linkText('/cv.pdf')).toBe('/cv.pdf');
  });
});

describe('dialValueSize', () => {
  const widthAt = (value: string) => dialValueSize(value) * 0.6 * value.length;
  it('sets short values at full size', () => {
    expect(dialValueSize('2')).toBe(26);
    expect(dialValueSize('38')).toBe(26);
  });
  it('shrinks longer values to stay inside the dial', () => {
    expect(dialValueSize('4,200 h')).toBeLessThan(26);
    expect(widthAt('4,200 h')).toBeLessThanOrEqual(76);
    expect(widthAt('2 Countries')).toBeLessThanOrEqual(76);
  });
  it('never drops below a readable size', () => {
    expect(dialValueSize('a very long metric value')).toBe(11);
  });
});
