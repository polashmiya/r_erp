import type { TFunction } from 'i18next';
import { roundAmount } from '@/kits/documents';
import { LEDGER, type LedgerType } from '@/kits/ledger';
import { partnerTypeOf } from '../journal-entry/lines';
import { hasPartner, singleBranch } from './request';
import { sumValues, withoutBranch } from './tree';
import type {
  LedgerSummaryDto,
  Statement,
  StatementFilters,
  StatementLine,
  StatementOptions,
} from './types';

const COLUMNS = ['opening', 'debit', 'credit', 'closing'];
const PARTNER_LEDGERS = { Customer: LEDGER.customer, Supplier: LEDGER.supplier };

function targetType({ ledgerType, accountId }: StatementFilters): LedgerType | undefined {
  if (hasPartner(ledgerType)) return ledgerType;
  if (ledgerType !== LEDGER.partnersOfAccount) return LEDGER.account;
  const partnerType = partnerTypeOf(accountId!);
  return partnerType && PARTNER_LEDGERS[partnerType];
}

export function buildLedger(
  rows: LedgerSummaryDto[],
  filters: StatementFilters,
  { onlyAdvances }: StatementOptions,
  t: TFunction,
): Statement {
  const { ledgerType, period } = filters;
  const typeId = targetType(filters);
  const advance = ledgerType === LEDGER.customer ? -1 : 1;

  const shown = rows.filter(
    (row) =>
      (row.numOpening || row.numDebit || row.numCredit) &&
      (!onlyAdvances || !hasPartner(ledgerType) || row.numClosing * advance > 0),
  );

  const toLine = (row: LedgerSummaryDto, depth: number): StatementLine => {
    const name = withoutBranch(row.strName, row.officeName);
    return {
      key: `${row.officeId ?? 0}/${row.intReffId}`,
      kind: 'account',
      depth,
      code: row.strCode,
      name,
      detail: row.partnerGroupName,
      values: [row.numOpening, row.numDebit, row.numCredit, row.numClosing].map(roundAmount),
      ledger: typeId && {
        typeId,
        id: row.intReffId,
        name,
        code: row.strCode,
        group: row.partnerGroupName,
        mobile: row.mobileNo,
        address: row.strAddress,
        branchId: row.officeId || singleBranch(filters),
        period,
      },
    };
  };

  const byBranch = () =>
    [...new Map(shown.map((row) => [row.officeId, row.officeName?.trim() ?? '']))]
      .sort(([, a], [, b]) => a.localeCompare(b))
      .map(([officeId, name]): StatementLine => {
        const items = shown.filter((row) => row.officeId === officeId).map((row) => toLine(row, 1));
        return {
          key: `branch/${officeId}`,
          kind: 'group',
          depth: 0,
          name,
          values: sumValues(items),
          items,
        };
      });

  const lines = filters.view === 'byBranch' ? byBranch() : shown.map((row) => toLine(row, 0));

  return {
    columns: COLUMNS.map((key) => ({
      key,
      title: t(`statement.${key}`),
      isLink: key === 'closing',
    })),
    lines,
    total: { name: t('table.total'), values: sumValues(lines) },
  };
}
