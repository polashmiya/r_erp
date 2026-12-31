import { shareOf } from './columns';
import type { AnalysisRow } from './types';

interface ProfitFooterDto {
  GrossSale?: number | null;
  ItemDiscount: number;
  OtherDiscount: number;
  NetSale: number;
  VATAmount: number;
  Cogs: number;
}

export interface ProfitLine {
  key: string;
  kind: 'part' | 'total';
  amount: number;
  share: number;
}

export function toProfitLines(row: AnalysisRow | undefined, isVatDeducted: boolean): ProfitLine[] {
  const [footer] = JSON.parse(String(row?.FooterJson || '[]')) as ProfitFooterDto[];
  if (!footer) return [];
  const { ItemDiscount, OtherDiscount, NetSale, VATAmount, Cogs } = footer;
  const gross = footer.GrossSale ?? NetSale + ItemDiscount + OtherDiscount + VATAmount;
  const discounted = gross - ItemDiscount - OtherDiscount;
  const sale = isVatDeducted ? discounted - VATAmount : discounted;
  const line = (key: string, amount: number, kind: ProfitLine['kind'] = 'part') => ({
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
