import { describe, expect, it } from 'vitest';
import { buildIdentityCard, startYear } from '../../src/packs/aviation/lib/identityCard';

const base = {
  profile: { name: 'Liya Bekele', role: 'First Officer, Boeing 737', location: 'Addis Ababa, Ethiopia' },
  metrics: [
    { value: '4,200 h', label: 'Total time', sublabel: '' },
    { value: '2', label: 'Type ratings', sublabel: '' },
    { value: '38', label: 'Destinations', sublabel: '' },
  ],
  experience: [
    { role: 'First Officer', period: '2021 – Present' },
    { role: 'First Officer, Dash 8', period: '2018 – 2021' },
    { role: 'Cadet', period: '2016 – 2018' },
  ],
} as any;

describe('startYear', () => {
  it('finds the first year', () => expect(startYear('2018 – 2021')).toBe('2018'));
  it('returns null without a year', () => expect(startYear('Present')).toBeNull());
});

describe('buildIdentityCard', () => {
  it('maps name, role, corner and two extras', () => {
    const c = buildIdentityCard(base);
    expect(c.name).toBe('Liya Bekele');
    expect(c.role).toBe('First Officer, Boeing 737');
    expect(c.corner).toBe('Addis Ababa, Ethiopia');
    expect(c.extras).toEqual([
      { label: 'Total time', value: '4,200 h' },
      { label: 'Type ratings', value: '2' },
    ]);
  });
  it('builds the journey from oldest to newest', () => {
    expect(buildIdentityCard(base).journey).toEqual({ from: 'Cadet, 2016', to: 'First Officer, 2021' });
  });
  it('omits the journey with fewer than two roles', () => {
    expect(buildIdentityCard({ ...base, experience: base.experience.slice(0, 1) }).journey).toBeNull();
    expect(buildIdentityCard({ ...base, experience: [] }).journey).toBeNull();
  });
  it('drops the year when the period has none', () => {
    const c = buildIdentityCard({ ...base, experience: [{ role: 'Captain', period: 'Present' }, { role: 'Cadet', period: 'Earlier' }] });
    expect(c.journey).toEqual({ from: 'Cadet', to: 'Captain' });
  });
  it('returns only the metrics it has', () => {
    expect(buildIdentityCard({ ...base, metrics: [base.metrics[0]] }).extras).toHaveLength(1);
    expect(buildIdentityCard({ ...base, metrics: [] }).extras).toEqual([]);
  });
});
