import { describe, expect, it } from 'vitest';
import { buildWaypoints, dialValueSize, dialValueWidth, linkText, logBlocks, splitMetrics } from '../../src/packs/aviation/lib/careerLog';
import { getHeadings } from '../../src/packs/aviation/lib/headings';

describe('buildWaypoints', () => {
  it('numbers from the oldest role', () => {
    const w = buildWaypoints(['new', 'mid', 'old']);
    expect(w.map((x) => x.code)).toEqual(['WPT 03', 'WPT 02', 'WPT 01']);
    expect(w[0].entry).toBe('new');
  });
  it('handles none', () => expect(buildWaypoints([])).toEqual([]));
  it('accepts a prefix', () => {
    expect(buildWaypoints(['new', 'old'], 'LEG').map((x) => x.code)).toEqual(['LEG 02', 'LEG 01']);
  });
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
    expect(h.legPrefix).toBe('WPT');
  });
  it('returns supply wording', () => {
    const h = getHeadings('aviation-supply');
    expect(h.eyebrow.contact).toBe('Notify party');
    expect(h.cardTitle).toBe('Parts order');
    expect(h.legPrefix).toBe('LEG');
  });
  it('returns technician wording', () => {
    const h = getHeadings('aviation-hangar');
    expect(h.eyebrow.experience).toBe('Work orders');
    expect(h.cardTitle).toBe('Task card');
    expect(h.legPrefix).toBe('TASK');
  });
  it('returns cabin crew wording', () => {
    const h = getHeadings('aviation-cabin');
    expect(h.eyebrow.contact).toBe('Call bell');
    expect(h.cardTitle).toBe('Crew ID');
    expect(h.legPrefix).toBe('DUTY');
  });
  it('gives every cabin crew block an eyebrow and a title', () => {
    const h = getHeadings('aviation-cabin');
    expect(h.eyebrow).toEqual({
      metrics: 'Flight record',
      experience: 'Duty roster',
      projects: 'Special flights',
      competencies: 'Safety and service',
      education: 'Training record',
      contact: 'Call bell',
    });
    expect(h.title).toEqual({
      metrics: 'The numbers that matter first',
      experience: 'Experience, one posting at a time',
      projects: 'Selected work',
      competencies: 'Training and languages',
      education: 'Education and training',
      contact: 'Get in touch',
    });
    expect(h.cardFrom).toBe('Joined as');
    expect(h.cardTo).toBe('Now');
  });
  it('gives every technician block an eyebrow and a title', () => {
    const h = getHeadings('aviation-hangar');
    expect(h.eyebrow).toEqual({
      metrics: 'Tech log',
      experience: 'Work orders',
      projects: 'Major checks',
      competencies: 'Authorisations',
      education: 'Training record',
      contact: 'Duty contact',
    });
    expect(h.title).toEqual({
      metrics: 'The numbers that matter first',
      experience: 'Experience, one task card at a time',
      projects: 'Selected work',
      competencies: 'Licences and type ratings',
      education: 'Education and training',
      contact: 'Get in touch',
    });
    expect(h.cardFrom).toBe('Started as');
    expect(h.cardTo).toBe('Now');
  });
  it('gives every supply block an eyebrow and a title', () => {
    const h = getHeadings('aviation-supply');
    expect(h.eyebrow).toEqual({
      metrics: 'Load sheet',
      experience: 'Routing',
      projects: 'Special handling',
      competencies: 'Manifest',
      education: 'Training record',
      contact: 'Notify party',
    });
    expect(h.title).toEqual({
      metrics: 'The numbers that matter first',
      experience: 'Experience, one leg at a time',
      projects: 'Selected work',
      competencies: 'Skills and certificates',
      education: 'Education and training',
      contact: 'Get in touch',
    });
    expect([h.cardFrom, h.cardTo]).toEqual(['Origin', 'Destination']);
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
  // The dial leaves about 76 units between its quarter ticks.
  const widthAt = (value: string) => dialValueSize(value) * dialValueWidth(value);
  it('sets short values at full size', () => {
    expect(dialValueSize('2')).toBe(26);
    expect(dialValueSize('38')).toBe(26);
  });
  it('shrinks longer values to stay inside the dial', () => {
    expect(dialValueSize('4,200 h')).toBeLessThan(26);
    for (const value of ['4,200 h', '99.2%', '100%', '12,400', '$1.2M']) {
      expect(widthAt(value)).toBeLessThanOrEqual(76);
    }
  });
  it('never drops below a readable size, where the dial squeezes the value instead', () => {
    expect(dialValueSize('a very long metric value')).toBe(11);
    expect(dialValueSize('2 Countries')).toBe(11);
  });
});

describe('dialValueWidth', () => {
  it('counts wide digits and a wider percent sign', () => {
    // Measured in Archivo 800 at 112% width: "100%" at size 26 is about 82 units wide.
    expect(dialValueWidth('100%') * 26).toBeGreaterThan(78);
  });
  it('counts punctuation and spaces as narrow', () => {
    expect(dialValueWidth('4,200')).toBeLessThan(dialValueWidth('42000'));
  });
});
