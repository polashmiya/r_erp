import { describe, expect, it } from 'vitest';
import { FALLBACK_ICON, iconNameFor } from './icons';

describe('iconNameFor', () => {
  it('maps Remix names with or without the ri- prefix', () => {
    expect(iconNameFor('ri-settings-3-line')).toBe('setting');
    expect(iconNameFor('settings-3-line')).toBe('setting');
    expect(iconNameFor(' settings-3-line ')).toBe('setting');
  });

  it('keeps app icon names and falls back for unknown or empty names', () => {
    expect(iconNameFor('tag')).toBe('tag');
    expect(iconNameFor('not-an-icon')).toBe(FALLBACK_ICON);
    expect(iconNameFor(null)).toBe(FALLBACK_ICON);
  });
});
