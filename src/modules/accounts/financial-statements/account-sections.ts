import type { TFunction } from 'i18next';
import { roundAmount } from '@/kits/documents';
import { LEDGER } from '@/kits/ledger';
import { ledgerPeriod, singleBranch } from './request';
import { accountSteps, toParts, toTree, withoutBranch } from './tree';
import type {
  StatementAccountDto,
  StatementFilters,
  StatementLine,
  StatementOptions,
} from './types';

export function sectionsOf(
  report: 'income' | 'balance',
  filters: StatementFilters,
  { showZero }: StatementOptions,
  t: TFunction,
) {
  const period = ledgerPeriod(report, filters);

  return (
    section: string,
    rows: StatementAccountDto[] | null,
    { sign = 1, partSign = 1 }: { sign?: number; partSign?: number } = {},
  ): StatementLine[] =>
    toTree(
      section,
      (rows ?? [])
        .filter((row) => showZero || row.amount)
        .map((row, index) => {
          const { chartOfAccId: id, chartOfAccCode: code, officeId, officeName, amount } = row;
          const name = withoutBranch(row.chartOfAccName, officeName);
          const key = `${id || `row${index}`}-${officeId}`;
          return {
            steps: accountSteps(row),
            account: {
              key,
              code,
              name,
              detail: officeName,
              values: [roundAmount(amount * sign)],
              items: toParts(
                (row.partnerGroupCategory ?? []).map((part) => ({
                  name: part.partnerGroupName,
                  values: [roundAmount(part.amount * partSign)],
                })),
                `${section}/${key}`,
                t('statement.noGroup'),
              ),
              ledger: id
                ? {
                    typeId: LEDGER.account,
                    id,
                    name,
                    code,
                    branchId: officeId || singleBranch(filters),
                    period,
                  }
                : undefined,
            },
          };
        }),
    );
}

export const totalLine = (key: string, name: string, value: number): StatementLine => ({
  key,
  kind: 'total',
  depth: 0,
  name,
  values: [roundAmount(value)],
});
