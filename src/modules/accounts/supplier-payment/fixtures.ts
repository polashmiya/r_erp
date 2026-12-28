import { NO_AMOUNTS } from './calculation';
import type { PayableGrnDto, PaymentLine, SupplierDues } from './types';

export const grn: PayableGrnDto = {
  purchaseOrderCode: null,
  purchaseReceiveId: 7,
  purchaseReceiveCode: 'GRN-ZZT-7',
  challanNO: 'ZZT-1',
  receiveDate: '2026-12-01T00:00:00',
  netAmount: 1000,
  returnAmount: 100,
  paidAmount: 200,
  pendingAmount: 700,
  supplierId: 3,
  supplierName: 'ZZT supplier',
  mobile: null,
  address: null,
  vatAmount: 0,
};

export const otherGrn: PayableGrnDto = {
  ...grn,
  purchaseReceiveId: 8,
  purchaseReceiveCode: 'GRN-ZZT-8',
  pendingAmount: 300.5,
};

export const line: PaymentLine = { ...grn, ...NO_AMOUNTS };

export const dues: SupplierDues = {
  supplierId: 3,
  ledgerBalance: -900.5,
  header: { totalAmount: 2000, returnAmount: 100, paidAmount: 899.5, pendingAmount: 1000.5 },
  row: [grn, otherGrn],
};
