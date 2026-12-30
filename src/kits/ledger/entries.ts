import { roundAmount } from '@/kits/documents';
import { OPENING_TEXT } from './constants';
import type { LedgerEntry, LedgerRowDto } from './types';

const textOf = (value: string | null) => value?.trim() ?? '';

export function toLedger(rows: LedgerRowDto[]) {
  const totals = { opening: 0, debit: 0, credit: 0, closing: 0 };
  const entries = rows.map((row, key): LedgerEntry => {
    const narration = textOf(row.strDescription);
    const isOpening = !row.subledgerHeaderId && narration.toLowerCase() === OPENING_TEXT;
    const change = row.numDebit - row.numCredit;
    totals.closing = roundAmount(totals.closing + change);
    if (isOpening) totals.opening = roundAmount(totals.opening + change);
    else {
      totals.debit = roundAmount(totals.debit + row.numDebit);
      totals.credit = roundAmount(totals.credit + row.numCredit);
    }
    return {
      key,
      voucherId: row.subledgerHeaderId,
      isOpening,
      date: row.dteDate,
      code: isOpening ? '' : textOf(row.strCode),
      type: textOf(row.transactionTypeName),
      branch: textOf(row.officeName),
      account: textOf(row.chartOfAccSubName),
      partner: textOf(row.partnerName),
      narration,
      debit: row.numDebit,
      credit: row.numCredit,
      balance: totals.closing,
    };
  });
  return { entries, totals };
}

export function searchEntries(entries: LedgerEntry[], search: string) {
  const text = search.trim().toLowerCase();
  return entries.filter(({ code, type, branch, account, partner, narration }) =>
    [code, type, branch, account, partner, narration].join('\n').toLowerCase().includes(text),
  );
}
