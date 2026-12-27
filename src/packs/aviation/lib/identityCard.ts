import type { PortfolioProfile } from '../../../schema/profile.schema';

export interface CardField {
  label: string;
  value: string;
}

export interface IdentityCardData {
  name: string;
  role: string;
  /** Corner label of the card: where the person is based. */
  corner: string;
  /** Oldest role to newest role, or null when there are fewer than two roles to span. */
  journey: { from: string; to: string } | null;
  /** Up to two further fields, taken from the first two metrics. */
  extras: CardField[];
}

/** First four-digit year in a free-text period such as "2018 – 2021", or null. */
export function startYear(period: string): string | null {
  const match = /\b(\d{4})\b/.exec(period);
  return match ? match[1] : null;
}

function stop(entry: { role: string; period: string }): string {
  const year = startYear(entry.period);
  return year ? `${entry.role}, ${year}` : entry.role;
}

export function buildIdentityCard(profile: PortfolioProfile): IdentityCardData {
  // `experience` is stored newest first.
  const { experience, metrics } = profile;
  const journey =
    experience.length >= 2
      ? { from: stop(experience[experience.length - 1]), to: stop(experience[0]) }
      : null;

  return {
    name: profile.profile.name,
    role: profile.profile.role,
    corner: profile.profile.location,
    journey,
    extras: metrics.slice(0, 2).map((metric) => ({ label: metric.label, value: metric.value })),
  };
}
