import { footerOf, shareOf } from './columns';
import type { AnalysisRow } from './types';

interface ProfitFooterDto {
  GrossSale?: number | null;
  ItemDiscount: number;
  OtherDiscount: number;
  NetSale: number;
  VATAmount: number;
  Cogs: number;
}

export interface StatementLine {
  key: string;
  kind: 'part' | 'total';
  amount: number;
  share: number;
}

export function toProfitLines(
  row: AnalysisRow | undefined,
  isVatDeducted: boolean,
): StatementLine[] {
  const footer = footerOf<ProfitFooterDto>(row);
  if (!footer) return [];
  const { ItemDiscount, OtherDiscount, NetSale, VATAmount, Cogs } = footer;
  const gross = footer.GrossSale ?? NetSale + ItemDiscount + OtherDiscount + VATAmount;
  const discounted = gross - ItemDiscount - OtherDiscount;
  const sale = isVatDeducted ? discounted - VATAmount : discounted;
  const line = (key: string, amount: number, kind: StatementLine['kind'] = 'part') => ({
    key,
    kind,
    amount,
    share: shareOf(amount, gross),
  });
  return [
    line('gross', gross, 'total'),
    line('itemDiscount', -ItemDiscount),
    line('specialDiscount', -OtherDiscount),
    ...(isVatDeducted ? [line('discounted', discounted, 'total'), line('vat', -VATAmount)] : []),
    line('sale', sale, 'total'),
    line('cost', -Cogs),
    line('profit', sale - Cogs, 'total'),
  ];
}

interface BillFooterDto {
  GrossSale: number;
  ItemDiscount: number;
  OtherDiscount: number;
  NetSale: number;
  VATAmount: number;
  Fractional: number;
  GrandTotal: number;
}

export function toBillLines(row: AnalysisRow | undefined): StatementLine[] {
  const footer = footerOf<BillFooterDto>(row);
  if (!footer?.GrandTotal) return [];
  const line = (key: string, amount: number, kind: StatementLine['kind'] = 'part') => ({
    key,
    kind,
    amount,
    share: shareOf(amount, footer.GrossSale),
  });
  return [
    line('billGross', footer.GrossSale, 'total'),
    line('itemDiscount', -footer.ItemDiscount),
    line('specialDiscount', -footer.OtherDiscount),
    line('sale', footer.NetSale, 'total'),
    line('vat', footer.VATAmount),
    line('rounding', footer.Fractional),
    line('billTotal', footer.GrandTotal, 'total'),
  ];
}
