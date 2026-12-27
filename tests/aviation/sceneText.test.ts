import { describe, expect, it } from 'vitest';
import { headlineSize } from '../../src/packs/aviation/lib/sceneText';

describe('headlineSize', () => {
  it('sets a short tagline at the full display size', () => {
    expect(headlineSize('Ten years in the air.')).toBe('large');
  });
  it('steps down for a sentence-length tagline', () => {
    expect(headlineSize('Calm hands, clear calls, on time.')).toBe('medium');
  });
  it('steps down again for a long tagline so it stays above the aircraft', () => {
    expect(headlineSize('Building embedded systems, robotics firmware, and clean developer tools.')).toBe('small');
  });
});
