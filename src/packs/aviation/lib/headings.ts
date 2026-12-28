import type { LogBlock } from './careerLog';

/** Presets the aviation family renders. Each new scene adds its preset here. */
export type AviationPreset = 'aviation-pilot' | 'aviation-supply' | 'aviation-hangar' | 'aviation-cabin';

export interface AviationHeadings {
  eyebrow: Record<LogBlock, string>;
  title: Record<LogBlock, string>;
  cardTitle: string;
  cardFrom: string;
  cardTo: string;
  /** Prefix of the generated codes on the experience list, such as `WPT 01`. */
  legPrefix: string;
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
    legPrefix: 'WPT',
  },
  'aviation-supply': {
    eyebrow: {
      metrics: 'Load sheet',
      experience: 'Routing',
      projects: 'Special handling',
      competencies: 'Manifest',
      education: 'Training record',
      contact: 'Notify party',
    },
    title: {
      metrics: 'The numbers that matter first',
      experience: 'Experience, one leg at a time',
      projects: 'Selected work',
      competencies: 'Skills and certificates',
      education: 'Education and training',
      contact: 'Get in touch',
    },
    cardTitle: 'Parts order',
    cardFrom: 'Origin',
    cardTo: 'Destination',
    legPrefix: 'LEG',
  },
  'aviation-hangar': {
    eyebrow: {
      metrics: 'Tech log',
      experience: 'Work orders',
      projects: 'Major checks',
      competencies: 'Authorisations',
      education: 'Training record',
      contact: 'Duty contact',
    },
    title: {
      metrics: 'The numbers that matter first',
      experience: 'Experience, one task card at a time',
      projects: 'Selected work',
      competencies: 'Licences and type ratings',
      education: 'Education and training',
      contact: 'Get in touch',
    },
    cardTitle: 'Task card',
    cardFrom: 'Started as',
    cardTo: 'Now',
    legPrefix: 'TASK',
  },
  'aviation-cabin': {
    eyebrow: {
      metrics: 'Flight record',
      experience: 'Duty roster',
      projects: 'Special flights',
      competencies: 'Safety and service',
      education: 'Training record',
      contact: 'Call bell',
    },
    title: {
      metrics: 'The numbers that matter first',
      experience: 'Experience, one posting at a time',
      projects: 'Selected work',
      competencies: 'Training and languages',
      education: 'Education and training',
      contact: 'Get in touch',
    },
    cardTitle: 'Crew ID',
    cardFrom: 'Joined as',
    cardTo: 'Now',
    legPrefix: 'DUTY',
  },
};

export function getHeadings(preset: AviationPreset): AviationHeadings {
  return HEADINGS[preset];
}
