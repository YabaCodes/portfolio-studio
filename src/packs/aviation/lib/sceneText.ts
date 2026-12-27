/**
 * Display size for a scene's closing headline (the profile's tagline). The
 * headline has to stay inside the band of sky above the aircraft, so longer
 * taglines step down in size instead of running into the artwork.
 */
export type HeadlineSize = 'large' | 'medium' | 'small';

export function headlineSize(text: string): HeadlineSize {
  if (text.length <= 26) return 'large';
  if (text.length <= 50) return 'medium';
  return 'small';
}
