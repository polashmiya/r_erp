import type { AnalysisRow } from './types';

export interface BillItemDto {
  BarCode: string;
  ItemName: string;
  SalePrice: number;
  Quantity: number;
  GrossSale: number;
  ItemDiscountAmount: number;
  OtherDiscountAmount: number;
  TotalDiscount: number;
  VATAmount: number;
  NetSales: number;
  NetPayable: number;
  SalesDetailsID: number;
}

export interface BillPaymentDto {
  PaymentMethodName: string;
  PaymentReference: string;
  CollectionAmount: number;
}

const listOf = <Dto>(json: AnalysisRow[string]) => JSON.parse(String(json || '[]')) as Dto[];

export const billItems = (bill: AnalysisRow) => listOf<BillItemDto>(bill.RowAsJson);
export const billPayments = (bill: AnalysisRow) => listOf<BillPaymentDto>(bill.PaymentModeAsJson);

export function billSums(items: BillItemDto[]) {
  const sum = (field: keyof BillItemDto) =>
    items.reduce((total, item) => total + Number(item[field] ?? 0), 0);
  return {
    Quantity: sum('Quantity'),
    GrossSale: sum('GrossSale'),
    ItemDiscount: sum('ItemDiscountAmount'),
    SpecialDiscount: sum('OtherDiscountAmount'),
    NetSales: sum('NetSales'),
    VATAmount: sum('VATAmount'),
    NetPayable: sum('NetPayable'),
  };
}
