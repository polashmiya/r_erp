import { expect, it } from 'vitest';
import { billPayments, billSums } from './bill';
import { invoiceRegister } from './reports/invoice-register';

const item = { ItemName: 'Miniket rice', Quantity: 2, GrossSale: 200, ItemDiscountAmount: 10 };
const line = { ...item, OtherDiscountAmount: 5, NetSales: 185, VATAmount: 15, NetPayable: 200 };
const bill = {
  InvoiceNo: 'B-1',
  Name: 'Asma',
  RowAsJson: JSON.stringify([line, { ...line, ItemName: 'Oil', Quantity: 1 }]),
  PaymentModeAsJson: JSON.stringify([
    { PaymentMethodName: 'CASH', CollectionAmount: 300 },
    { PaymentMethodName: 'VISA', CollectionAmount: 100 },
  ]),
};

it('adds the items of a bill together', () => {
  expect(invoiceRegister.toRow!(bill, { view: 'document' })).toMatchObject({
    DimName: 'B-1',
    Quantity: 3,
    ItemDiscount: 20,
    SpecialDiscount: 10,
    NetPayable: 400,
    PaidWith: 'CASH, VISA',
  });
  expect(billSums([])).toMatchObject({ Quantity: 0, NetPayable: 0 });
  expect(billPayments({})).toEqual([]);
});

it('gives the items of every bill with the bill they are on', () => {
  const lines = invoiceRegister.itemsOf!(bill);
  expect(lines).toHaveLength(2);
  expect(lines[1]).toMatchObject({ InvoiceNo: 'B-1', ItemName: 'Oil', Quantity: 1 });
  expect(String(lines[0]!.Bill)).toContain('B-1');
});
