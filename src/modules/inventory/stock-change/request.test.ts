import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { disposeDetails, stockItem, stockLine } from './fixtures';
import { newStockChange, toSaveRequest, toStockChangeForm, toStockLine } from './request';

const bu = { accountId: 1, businessUnitId: 3 } as BusinessUnit;

describe('toStockLine', () => {
  it('starts with one piece, or with what is left of a loose item', () => {
    const loose = { ...stockItem, IsNoDecimalQty: false, CurrentStock: 0.75, PendingQty: 0.5 };
    expect(toStockLine('itemDispose', stockItem, 'key')).toMatchObject({ Qty: 1, stockKey: 'key' });
    expect(toStockLine('itemDispose', loose, 'key').Qty).toBe(0.25);
  });

  it('starts a count with the system stock', () => {
    const count = (changes: object) =>
      toStockLine('stockAdjustment', { ...stockItem, ...changes }, 'key').Qty;
    expect(count({})).toBe(5);
    expect(count({ CurrentStock: 2.5 })).toBe(2);
    expect(count({ CurrentStock: 2.5, IsNoDecimalQty: false })).toBe(2.5);
    expect(count({ CurrentStock: -4 })).toBe(0);
  });
});

describe('toSaveRequest', () => {
  const values = {
    ...newStockChange(),
    TransactionDate: '2026-12-05',
    BranchId: 1,
    WarehouseId: 2,
    Remarks: ' ZZT broken ',
    Items: [stockLine],
  };

  it('sends a new record for approval', () => {
    expect(toSaveRequest(bu, 'itemDispose', values, { id: 0, isDraft: false })).toEqual({
      AccountId: 1,
      BusinessUnitId: 3,
      ItemDisposeId: 0,
      AdjustmentTypeId: 29,
      SaveAs: 'Pending',
      TransactionDate: '2026-12-05',
      BranchId: 1,
      WarehouseId: 2,
      Remarks: 'ZZT broken',
      Items: [{ ItemId: 11, Qty: 2 }],
    });
  });

  it('sends a draft without remarks', () => {
    const request = toSaveRequest(
      bu,
      'itemDispose',
      { ...values, Remarks: ' ' },
      { id: 5, isDraft: true },
    );
    expect(request).toMatchObject({ ItemDisposeId: 5, SaveAs: 'Draft', Remarks: null });
  });

  it('sends the counted stock of a saved adjustment', () => {
    const { Header, Items, History } = disposeDetails;
    const form = toStockChangeForm({
      Header: { ...Header, AdjustmentTypeId: 28 },
      Items: Items.map((line) => ({ ...line, DisposeQty: 0, PhysicalQty: 9 })),
      History,
    });
    expect(toSaveRequest(bu, 'stockAdjustment', form, { id: 5, isDraft: false })).toMatchObject({
      AdjustmentTypeId: 28,
      Items: [{ ItemId: 11, Qty: 9 }],
    });
  });

  it('sends a saved record back unchanged', () => {
    const form = toStockChangeForm(disposeDetails);
    expect(toSaveRequest(bu, 'itemDispose', form, { id: 5, isDraft: false })).toMatchObject({
      TransactionDate: '2026-12-05',
      Remarks: 'ZZT broken',
      Items: [{ ItemId: 11, Qty: 2 }],
    });
  });
});
