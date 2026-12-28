import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { grnLine, itemLine, returnDetails, returnItem } from './fixtures';
import { newReturn, toItemLine, toReturnForm, toReturnRequest } from './request';
import type { ReturnFormValues } from './types';

const bu = { accountId: 1, businessUnitId: 3 } as BusinessUnit;

const values: ReturnFormValues = {
  ...newReturn(),
  TransactionDate: '2026-12-05',
  BranchId: 1,
  WarehouseId: 2,
  SupplierId: 3,
  VatMode: 1,
  ReturnReason: ' ',
  Remarks: ' torn ',
};

describe('toItemLine', () => {
  it('starts with one piece at the last cost', () => {
    expect(toItemLine(returnItem)).toMatchObject({ Qty: 1, CostPrice: 90, ItemCode: '880011' });
    expect(toItemLine({ ...returnItem, LastSupplierCost: 80 }).CostPrice).toBe(80);
  });
});

describe('toReturnRequest', () => {
  it('sends only the chosen GRN lines and no VAT mode', () => {
    const lines = [
      { ...grnLine, Qty: 2 },
      { ...grnLine, ItemId: 12, Qty: null },
    ];
    expect(toReturnRequest(bu, { ...values, GrnLines: lines }, true)).toEqual({
      AccountId: 1,
      BusinessUnitId: 3,
      PurchaseReturnId: 0,
      ReturnType: 'WithRef',
      TransactionDate: '2026-12-05',
      BranchId: 1,
      WarehouseId: 2,
      SupplierId: 3,
      VatMode: null,
      ReturnReason: null,
      Remarks: 'torn',
      ChallanNo: null,
      VehicleInfo: null,
      StrAttachmentId: null,
      Items: [{ PurchaseReceiveId: 7, ItemId: 11, IsFree: false, Qty: 2 }],
    });
  });

  it('sends cost and VAT of items without a GRN', () => {
    const request = toReturnRequest(bu, { ...values, ItemLines: [itemLine] }, false);
    expect(request).toMatchObject({
      ReturnType: 'WithoutRef',
      VatMode: 1,
      Items: [{ ItemId: 11, IsFree: false, Qty: 2, CostPrice: 115, VatPercent: 15 }],
    });
  });

  it('sends a saved return back unchanged', () => {
    const request = toReturnRequest(bu, toReturnForm(returnDetails), true, returnDetails.Header);
    expect(request).toMatchObject({
      PurchaseReturnId: 5,
      TransactionDate: '2026-12-05',
      ReturnReason: 'Damaged',
      ChallanNo: 'RC-5',
      VehicleInfo: 'Van 1',
      Items: [{ PurchaseReceiveId: 7, ItemId: 11, IsFree: false, Qty: 2 }],
    });
  });
});

describe('toReturnForm', () => {
  it('puts the lines in the table of their type', () => {
    const withGrn = toReturnForm(returnDetails);
    expect(withGrn.GrnLines).toHaveLength(1);
    expect(withGrn.ItemLines).toHaveLength(0);
    const header = { ...returnDetails.Header, ReturnTypeId: 3 };
    const withoutGrn = toReturnForm({ ...returnDetails, Header: header });
    expect(withoutGrn.GrnLines).toHaveLength(0);
    expect(withoutGrn.ItemLines[0]).toMatchObject({ Qty: 2, Stock: 9, ItemCode: '880011' });
  });
});
