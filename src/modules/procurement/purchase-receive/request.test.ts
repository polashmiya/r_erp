import { describe, expect, it } from 'vitest';
import type { BusinessUnit } from '@/shared/session';
import { purchaseItem, receiveDetails, receiveLine } from './fixtures';
import { newReceive, toLine, toReceiveForm, toReceiveRequest } from './request';
import type { ReceiveFormValues } from './types';

const bu = { accountId: 1, businessUnitId: 3 } as BusinessUnit;

describe('toLine', () => {
  it('starts with the last cost and one piece', () => {
    expect(toLine(purchaseItem, 0)).toMatchObject({ Qty: 1, CostPrice: 100, VatValue: 0 });
    expect(toLine(purchaseItem, 2)).toMatchObject({ VatType: 'Percent', VatValue: 15 });
  });
});

describe('toReceiveRequest', () => {
  const values: ReceiveFormValues = {
    ...newReceive(),
    TransactionDate: '2026-12-01',
    BranchId: 1,
    WarehouseId: 2,
    SupplierId: 3,
    ChallanNo: ' CH-1 ',
    Remarks: ' ',
    PaymentTypeId: 4,
    PaymentDays: 30,
    VatMode: 2,
    Items: [{ ...receiveLine, CostPrice: 10.123456 }],
  };

  it('trims texts and rounds numbers', () => {
    expect(toReceiveRequest(bu, 0, values, true)).toMatchObject({
      AccountId: 1,
      BusinessUnitId: 3,
      PurchaseReceiveId: 0,
      ChallanNo: 'CH-1',
      SupplierInvoiceNo: null,
      Remarks: null,
      PaymentDays: 30,
      Items: [{ CostPrice: 10.1235, VatType: 'Percent', VatValue: 15 }],
    });
  });

  it('sends no VAT and no payment days when they do not apply', () => {
    const request = toReceiveRequest(bu, 5, { ...values, VatMode: 0 }, false);
    expect(request.PaymentDays).toBeNull();
    expect(request.Items[0]).toMatchObject({ VatType: null, VatValue: null });
  });

  it('sends a saved draft back unchanged', () => {
    const request = toReceiveRequest(bu, 5, toReceiveForm(receiveDetails), false);
    expect(request).toMatchObject({
      PurchaseReceiveId: 5,
      TransactionDate: '2026-12-01',
      SupplierInvoiceNo: 'INV-1',
      PaymentTypeId: null,
      Items: [
        {
          ItemId: 11,
          Qty: 10,
          DiscountType: 'Percent',
          OtherCostType: 'Amount',
          FreeItems: [{ ItemId: 12, Qty: 1 }],
        },
      ],
    });
  });
});
