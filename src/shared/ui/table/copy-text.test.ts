import { describe, expect, it } from 'vitest';
import { copyText } from './copy-text';

const cell = (html: string) => {
  const element = document.createElement('span');
  element.innerHTML = html;
  return element;
};

describe('copyText', () => {
  it('copies the visible text and skips decorative parts', () => {
    const name = cell('<span aria-hidden="true">RO</span><span>Roni</span>');
    expect(copyText(name)).toBe('Roni');
  });

  it('joins nested text with single spaces', () => {
    expect(copyText(cell('<b> Decimal </b>\n · <i>2 places</i> '))).toBe('Decimal · 2 places');
  });

  it('returns an empty string without an element', () => {
    expect(copyText(null)).toBe('');
  });
});
