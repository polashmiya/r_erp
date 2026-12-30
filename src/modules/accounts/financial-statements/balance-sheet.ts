import type { TFunction } from 'i18next';
import { roundAmount } from '@/kits/documents';
import { sectionsOf, totalLine } from './account-sections';
import type {
  BalanceSheetDto,
  Statement,
  StatementAccountDto,
  StatementFilters,
  StatementOptions,
} from './types';

const CREDIT_SIDE = { partSign: -1 };

const amountOf = (...lists: (StatementAccountDto[] | null)[]) =>
  roundAmount(lists.flatMap((list) => list ?? []).reduce((sum, row) => sum + row.amount, 0));

export function buildBalanceSheet(
  sheet: BalanceSheetDto,
  filters: StatementFilters,
  options: StatementOptions,
  t: TFunction,
): Statement {
  const section = sectionsOf('balance', filters, options, t);
  const liabilities = amountOf(sheet.nonCurrentLiabilities, sheet.currentLiabilities);
  const equity = amountOf(sheet.equity);
  const total = (key: string, value: number) => totalLine(key, t(`statement.${key}`), value);

  return {
    columns: [{ key: 'amount', title: t('statement.amount'), isLink: true }],
    lines: [
      ...section('nonCurrentAssets', sheet.nonCurrentAssets),
      ...section('currentAssets', sheet.currentAssets),
      total('totalAssets', sheet.totalAssets),
      ...section('nonCurrentLiabilities', sheet.nonCurrentLiabilities, CREDIT_SIDE),
      ...section('currentLiabilities', sheet.currentLiabilities, CREDIT_SIDE),
      total('totalLiabilities', liabilities),
      ...section('equity', sheet.equity, CREDIT_SIDE),
      total('totalEquity', equity),
    ],
    total: {
      name: t('statement.totalLiabilitiesAndEquity'),
      values: [roundAmount(liabilities + equity)],
    },
    difference: roundAmount(sheet.totalAssets - liabilities - equity),
  };
}
