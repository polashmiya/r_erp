import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { design } from './fixtures';
import {
  classText,
  metalNames,
  NEW_DESIGN,
  toDesignCopy,
  toDesignRequest,
  toDesignValues,
} from './request';

const bu = { accountId: 1, businessUnitId: 2 } as BusinessUnit;

describe('toDesignRequest', () => {
  it('sends a saved design back unchanged', () => {
    expect(toDesignRequest(bu, toDesignValues(design))).toEqual({
      AccountId: 1,
      BusinessUnitId: 2,
      DesignCode: 'ZZT-D7',
      DesignName: 'ZZT ring',
      ItemCategoryId: 3,
      ItemSubCategoryId: 4,
      ItemMinorCategoryId: 5,
      MetalIds: [1, 8],
      ApproxAmounts: [
        { MetalId: 1, ApproxWeight: 12.5, ApproxPieces: null },
        { MetalId: 8, ApproxWeight: 0.5, ApproxPieces: 10 },
      ],
      SpecificationNotes: null,
      IsActive: false,
    });
  });

  it('leaves blank codes and metals without amounts out', () => {
    const metals = [{ MetalId: 1, ApproxWeight: null, ApproxPieces: null }];
    const request = toDesignRequest(bu, { ...NEW_DESIGN, DesignName: ' ZZT ', metals });
    expect(request).toMatchObject({
      DesignCode: null,
      DesignName: 'ZZT',
      MetalIds: [1],
      ApproxAmounts: [],
    });
  });
});

describe('toDesignCopy', () => {
  it('starts active, without the code and the image', () => {
    const copy = toDesignCopy(design);
    expect(copy).toMatchObject({ DesignCode: '', IsActive: true, image: [] });
    expect(copy.metals).toHaveLength(2);
  });
});

it('names the metals and the classification', () => {
  expect(metalNames(design)).toBe('Gold, Ruby');
  expect(classText(design)).toBe('Ornaments › Ring › Bridal');
});
