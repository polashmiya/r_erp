import { describe, expect, it } from 'vitest';
import { ApiError } from '@/shared/api';
import type { BusinessUnit } from '@/shared/session';
import { throwProblems, toMetalProfileRequest } from './api';
import { diamond, gold, goldProfile, karat22, mixedKarat } from './fixtures';
import { attributeItems, isComplete, isLooser, purityOf, rangeText } from './rules';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

describe('toMetalProfileRequest', () => {
  it('sends the whole loaded profile without its read-only fields', () => {
    const body = toMetalProfileRequest(bu, { ...goldProfile, MinPurity: 91 });
    expect(body).toMatchObject({
      AccountId: 1,
      MetalTypeId: 1,
      UseAsItemTypeId: 2,
      ProfileCode: 'GL-0007',
      KaratAttrId: 3,
      GoldColorAttrId: 13,
      StdPurity: 91.6,
      MinPurity: 91,
      SizeFromCt: null,
    });
    expect(body).not.toHaveProperty('ProfileName');
  });

  it('sends no code when it is left blank, so the server makes one', () => {
    expect(toMetalProfileRequest(bu, { ProfileCode: ' ' }).ProfileCode).toBeNull();
  });
});

describe('throwProblems', () => {
  it('shows every problem of the save instead of only their count', () => {
    const error = new ApiError('Please fix 2 problems before saving.', 200, {
      Errors: ['Range overlaps.', 'Code is used.'],
    });
    expect(() => throwProblems(error)).toThrow('Range overlaps. Code is used.');
  });

  it('keeps any other error as it is', () => {
    expect(() => throwProblems(new ApiError('Not found.'))).toThrow('Not found.');
  });
});

describe('rules', () => {
  it('fills the purity range around the default of the karat', () => {
    expect(purityOf(karat22)).toEqual({ StdPurity: 91.6, MinPurity: 91.1, MaxPurity: 92.1 });
    expect(purityOf({ ...karat22, DefaultPurity: 99.9 })?.MaxPurity).toBe(100);
    expect(purityOf(mixedKarat)).toEqual({ StdPurity: null, MinPurity: 0, MaxPurity: 100 });
    expect(purityOf({ ...karat22, DefaultPurity: null })).toBeNull();
  });

  it('lists only the values of the chosen metal and field', () => {
    const rows = [karat22, mixedKarat, { ...karat22, MetalTypeId: 3 }];
    expect(attributeItems(rows, gold, 'Karat').map((item) => item.label)).toEqual([
      '22K',
      'Mixed / Scrap',
    ]);
    expect(attributeItems(rows, gold, 'GoldColor')).toEqual([]);
  });

  it('knows when every required field of the metal is filled', () => {
    const noStandard = { ...goldProfile, StdPurity: null };
    expect(isComplete(gold, false, goldProfile)).toBe(true);
    expect(isComplete(gold, false, noStandard)).toBe(false);
    expect(isComplete(gold, true, noStandard)).toBe(true);
    expect(isComplete(diamond, false, goldProfile)).toBe(false);
  });

  it('finds a purity range that accepts more than before', () => {
    expect(isLooser(goldProfile, goldProfile)).toBe(false);
    expect(isLooser(goldProfile, { MinPurity: 91.5, MaxPurity: 92 })).toBe(false);
    expect(isLooser(goldProfile, { MinPurity: 90, MaxPurity: 92 })).toBe(true);
    expect(isLooser(goldProfile, { MinPurity: 91.1, MaxPurity: 93 })).toBe(true);
  });

  it('writes a range with one side open', () => {
    expect(rangeText(0.002, 0.003)).toBe('0.002 – 0.003');
    expect(rangeText(null, null)).toBe('—');
  });
});
