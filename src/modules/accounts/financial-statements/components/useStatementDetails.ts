import { useTranslation } from 'react-i18next';
import { LEDGER } from '@/kits/ledger';
import { useBranchOptions, type LookupItem } from '@/kits/lookups';
import { MONTH_FORMAT } from '@/kits/reports';
import { formatDate } from '@/shared/utils';
import { useLedgerAccounts, usePartnerGroups } from '../api';
import { hasPartner, hasPartnerGroup, isAsOf, ledgerPeriod } from '../request';
import type { ReportType, StatementFilters } from '../types';

const labelsOf = (options: LookupItem[] | undefined, ids: (number | undefined)[]) =>
  (options ?? [])
    .filter((option) => ids.includes(option.value))
    .map((option) => option.label)
    .join(', ');

export function useStatementDetails(report: ReportType) {
  const { t } = useTranslation();
  const { data: branches } = useBranchOptions();
  const { data: accounts } = useLedgerAccounts(false);
  const { data: groups } = usePartnerGroups(LEDGER.partnersOfAccount);

  const periodOf = (filters: StatementFilters) => {
    const [from, to] = ledgerPeriod(report, filters).map((date) =>
      formatDate(date, filters.view === 'byMonth' ? MONTH_FORMAT : undefined),
    );
    if (isAsOf(report, filters)) return t('statement.asOfDate', { date: to });
    return report === 'balance' ? t('statement.asOfWithIncome', { from, to }) : `${from} – ${to}`;
  };

  const ledgerOf = ({
    ledgerType,
    accountIds,
    accountId,
    partner,
    partnerGroupId,
  }: StatementFilters) => [
    ledgerType !== LEDGER.partnersOfAccount && t(`ledger.type_${ledgerType}`),
    ledgerType === LEDGER.account && labelsOf(accounts, accountIds),
    ledgerType === LEDGER.partnersOfAccount && labelsOf(accounts, [accountId]),
    hasPartner(ledgerType) && partner?.Label,
    hasPartnerGroup(ledgerType) && labelsOf(groups, [partnerGroupId]),
  ];

  return (filters: StatementFilters): string[] =>
    [
      periodOf(filters),
      labelsOf(branches, filters.view === 'byBranch' ? filters.branchIds : [filters.branchId]) ||
        t('report.allBranches'),
      ...(report === 'ledger' ? ledgerOf(filters) : []),
    ].filter((text): text is string => !!text);
}
