import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { itemRow } from './fixtures';
import {
  calculatePrice,
  managerCode,
  NEW_ITEM,
  profitOf,
  toItemCopy,
  toItemRequest,
  toItemValues,
} from './request';

const bu: BusinessUnit = {
  key: '1-1',
  accountId: 1,
  businessUnitId: 1,
  name: 'Unit',
  accountName: 'Account',
  address: '',
};

describe('toItemRequest', () => {
  it('sends the whole loaded record back when nothing was changed', () => {
    expect(itemRow).toMatchObject(toItemRequest(bu, toItemValues(itemRow)));
  });

  it('sends no barcode when the server makes it and trims texts', () => {
    const body = toItemRequest(bu, {
      ...NEW_ITEM,
      ItemName: ' New Oil ',
      IsAutoBarcode: true,
      Notes: ' ',
    });
    expect(body).toMatchObject({
      ItemName: 'New Oil',
      BarCode: null,
      IsAutoBarcode: true,
      Notes: null,
      IsNoDecimalQty: false,
      SupplierId: null,
    });
  });

  it('drops the conversion and the master item with the field they belong to', () => {
    const body = toItemRequest(bu, {
      ...toItemValues(itemRow),
      AltUomId: undefined,
      IsChildItem: false,
    });
    expect(body).toMatchObject({ AltUomId: null, AltUomConversionQty: null, MasterItemId: null });
  });
});

describe('toItemCopy', () => {
  it('keeps the details but not the barcode, image and status', () => {
    expect(toItemCopy(itemRow)).toMatchObject({
      ItemName: itemRow.ItemName,
      CategoryId: itemRow.CategoryId,
      SalesPrice: itemRow.SalesPrice,
      BarCode: '',
      image: [],
      IsActive: true,
    });
  });
});

describe('prices', () => {
  const prices = { CostPrice: 80, SalesPrice: 200, priceChange: 25 } as const;

  it('adds to the cost or takes from the sales price', () => {
    expect(calculatePrice({ ...prices, priceBase: 'cost', priceUnit: 'percent' })).toEqual({
      SalesPrice: 100,
    });
    expect(calculatePrice({ ...prices, priceBase: 'sale', priceUnit: 'amount' })).toEqual({
      CostPrice: 175,
    });
  });

  it('changes nothing until both numbers are there', () => {
    expect(
      calculatePrice({ ...prices, priceChange: null, priceBase: 'cost', priceUnit: 'amount' }),
    ).toEqual({});
    expect(calculatePrice({ priceChange: 5, priceBase: 'cost', priceUnit: 'amount' })).toEqual({});
  });

  it('works out the profit without dividing by zero', () => {
    expect(profitOf(80, 100)).toEqual({ profit: 20, grossProfit: 20, markup: 25 });
    expect(profitOf()).toEqual({ profit: 0, grossProfit: 0, markup: 0 });
  });
});

describe('managerCode', () => {
  it('names the profile that manages the item', () => {
    expect(managerCode(itemRow)).toBeUndefined();
    expect(managerCode({ ...itemRow, MetalProfileCode: 'MP-1' })).toBe('MP-1');
    expect(managerCode({ ...itemRow, DesignCode: 'DS-1' })).toBe('DS-1');
  });
});
