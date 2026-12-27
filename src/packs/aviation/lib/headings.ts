import type { LogBlock } from './careerLog';

/** Presets the aviation family renders. Each new scene adds its preset here. */
export type AviationPreset = 'aviation-pilot';

export interface AviationHeadings {
  eyebrow: Record<LogBlock, string>;
  title: Record<LogBlock, string>;
  cardTitle: string;
  cardFrom: string;
  cardTo: string;
}

const HEADINGS: Record<AviationPreset, AviationHeadings> = {
  'aviation-pilot': {
    eyebrow: {
      metrics: 'Flight log',
      experience: 'Route flown',
      projects: 'Flight plan',
      competencies: 'Papers on board',
      education: 'Training record',
      contact: 'Cleared to contact',
    },
    title: {
      metrics: 'The numbers that matter first',
      experience: 'Experience, one waypoint at a time',
      projects: 'Selected work',
      competencies: 'Skills and ratings',
      education: 'Education and training',
      contact: 'Get in touch',
    },
    cardTitle: 'Boarding pass',
    cardFrom: 'From',
    cardTo: 'To',
  },
};

export function getHeadings(preset: AviationPreset): AviationHeadings {
  return HEADINGS[preset];
}
