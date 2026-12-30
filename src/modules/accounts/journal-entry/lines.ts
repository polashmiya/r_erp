import { roundAmount } from '@/kits/documents';
import { PARTNER_TYPE_BY_HEAD, VOUCHER } from './constants';
import type { JournalOptionDto, VoucherFormValues, VoucherLine, VoucherType } from './types';

export const isCash = (type: VoucherType) =>
  type === VOUCHER.cashReceive || type === VOUCHER.cashPayment;

export const isBank = (type: VoucherType) =>
  type === VOUCHER.bankReceive || type === VOUCHER.bankPayment;

export const isReceive = (type: VoucherType) =>
  type === VOUCHER.cashReceive || type === VOUCHER.bankReceive;

export const hasSides = (type: VoucherType) => !isCash(type) && !isBank(type);

export const partnerTypeOf = (chartOfAccId: number) => PARTNER_TYPE_BY_HEAD[chartOfAccId];

let lastKey = 0;
export const newKey = () => ++lastKey;

const sumOf = (lines: VoucherLine[]) =>
  roundAmount(lines.reduce((sum, line) => sum + (line.Amount ?? 0), 0));

export const totalsOf = (lines: VoucherLine[]) => ({
  debit: sumOf(lines.filter((line) => line.IsDebit)),
  credit: sumOf(lines.filter((line) => !line.IsDebit)),
  total: sumOf(lines),
});

export function newLine(
  type: VoucherType,
  head: JournalOptionDto,
  lines: VoucherLine[],
): VoucherLine {
  const { debit, credit } = totalsOf(lines);
  const missing = hasSides(type) ? roundAmount(Math.abs(debit - credit)) : 0;
  return {
    key: newKey(),
    ChartOfAccId: head.Value,
    ChartOfAccCode: head.Code ?? '',
    ChartOfAccName: head.Label,
    PartnerId: null,
    PartnerName: null,
    IsDebit: hasSides(type) && debit <= credit,
    Amount: missing || null,
    Remarks: '',
  };
}

export const isAdded = (lines: VoucherLine[], chartOfAccId: number) =>
  !partnerTypeOf(chartOfAccId) && lines.some((line) => line.ChartOfAccId === chartOfAccId);

export type LinesProblem =
  | { key: 'noLines' | 'overControl' }
  | { key: 'noAmount' | 'duplicate' | 'noCustomer' | 'noSupplier'; name: string }
  | { key: 'unbalanced'; amount: number };

export function linesProblem({
  VoucherTypeId,
  ControlAmount,
  lines,
}: Pick<VoucherFormValues, 'VoucherTypeId' | 'ControlAmount' | 'lines'>): LinesProblem | null {
  if (!lines.length) return { key: 'noLines' };
  const seen = new Set<string>();
  for (const { ChartOfAccId, ChartOfAccName: name, PartnerId, Amount } of lines) {
    if (!Amount) return { key: 'noAmount', name };
    const partnerType = partnerTypeOf(ChartOfAccId);
    if (partnerType && !PartnerId) return { key: `no${partnerType}`, name };
    const id = `${ChartOfAccId}:${PartnerId ?? 0}`;
    if (seen.has(id)) return { key: 'duplicate', name };
    seen.add(id);
  }
  const { debit, credit, total } = totalsOf(lines);
  const sides = hasSides(VoucherTypeId);
  if (sides && debit !== credit)
    return { key: 'unbalanced', amount: roundAmount(Math.abs(debit - credit)) };
  if (ControlAmount && (sides ? Math.max(debit, credit) : total) > ControlAmount)
    return { key: 'overControl' };
  return null;
}
