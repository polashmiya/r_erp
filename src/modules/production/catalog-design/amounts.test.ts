import { describe, expect, it } from 'vitest';
import type { TFunction } from 'i18next';
import { amountProblem, amountTexts, centsText, grossWeight, toCarats, toUnit } from './amounts';
import { gold, ruby } from './fixtures';

const amount = (ApproxWeight: number | null, ApproxPieces: number | null) => ({
  ApproxWeight,
  ApproxPieces,
});

const t = ((key: string, { value }: { value: string }) =>
  `${value} ${key.split('.')[1]}`) as unknown as TFunction;

describe('stone units', () => {
  it('turns carats into cents and back without rounding noise', () => {
    expect(toUnit(0.57, 'cent')).toBe(57);
    expect(toCarats(57, 'cent')).toBe(0.57);
    expect(toUnit(0.57, 'ct')).toBe(0.57);
    expect(toUnit(null, 'cent')).toBeNull();
    expect(toCarats(null, 'cent')).toBeNull();
  });
});

describe('grossWeight', () => {
  it('adds grams and carats, and is empty without weights', () => {
    expect(grossWeight([gold, ruby])).toBeCloseTo(12.6);
    expect(grossWeight([{ ...gold, ApproxWeight: null }])).toBeNull();
  });
});

describe('amountProblem', () => {
  it('needs both or none for a stone, and never 0', () => {
    expect(amountProblem(ruby, amount(0.5, 10))).toBeNull();
    expect(amountProblem(ruby, amount(null, null))).toBeNull();
    expect(amountProblem(ruby, amount(0.5, null))).toBe('both');
    expect(amountProblem(ruby, amount(null, 10))).toBe('both');
    expect(amountProblem(gold, amount(0, null))).toBe('zero');
    expect(amountProblem(gold, amount(2, null))).toBeNull();
  });
});

describe('amountTexts', () => {
  it('leaves out metals without an amount', () => {
    const none = { ...gold, ...amount(null, null) };
    expect(amountTexts(t, [gold, none, ruby])).toEqual([
      'Gold 12.500 grams',
      'Ruby 10 pcs · 50 cents',
    ]);
    expect(centsText(t, 0.145)).toBe('14.5 cents');
  });
});
