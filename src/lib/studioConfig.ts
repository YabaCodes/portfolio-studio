import { withBase } from './paths';

/**
 * Central configuration for your public Portfolio Studio storefront.
 * Edit these values anytime to point order buttons to your Google Form, Tally, email, or WhatsApp.
 */
export const STUDIO_CONFIG = {
  brandName: 'Portfolio Studio',
  ownerName: 'Yeabsra Mekdim',
  ownerWebsite: 'https://yeabsra.mekdim.com',
  /**
   * Optional: Paste your Google Form or Tally intake URL here (e.g. "https://tally.so/r/xxxxx").
   * When set, storefront and demo request links open the form with the selected preferences.
   */
  intakeFormUrl: '',
  /**
   * Optional: Public business/studio email for direct mailto submissions on /order.
   * Leave empty to keep your personal email private on public GitHub Pages.
   */
  contactEmail: '',
  /**
   * Optional: Direct WhatsApp or LinkedIn messaging URL (e.g. "https://wa.me/8869xxxxxxxx").
   */
  directMessageUrl: '',
};

export function getIntakeHref(preferences: { tier?: string; theme?: string } = {}): string {
  const parameters = new URLSearchParams();
  if (preferences.tier) parameters.set('tier', preferences.tier);
  if (preferences.theme) parameters.set('theme', preferences.theme);

  if (STUDIO_CONFIG.intakeFormUrl) {
    const url = new URL(STUDIO_CONFIG.intakeFormUrl);
    parameters.forEach((value, key) => url.searchParams.set(key, value));
    return url.toString();
  }

  const query = parameters.toString();
  return withBase(query ? `/order/?${query}` : '/order/');
}
