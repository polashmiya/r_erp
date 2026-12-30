import dayjs from 'dayjs';
import { LEDGER, type LedgerType } from '@/kits/ledger';
import { REPORT_DAYS, type Period } from '@/kits/reports';
import { API_DATE_FORMAT } from '@/shared/utils';
import { MAX_MONTHS, STATEMENT_API, TRIAL_START, TRIAL_TYPE } from './constants';
import type { ReportType, StatementFilters } from './types';

const dayText = (date: dayjs.Dayjs) => date.format(API_DATE_FORMAT);

export const lastDays = (to: string): Period => [
  dayText(dayjs(to).subtract(REPORT_DAYS, 'day')),
  to,
];

export function newStatementFilters(report?: ReportType): StatementFilters {
  const today = dayjs();
  return {
    view: 'standard',
    ledgerType: LEDGER.account,
    period:
      report === 'balance'
        ? [dayText(today.startOf('year')), dayText(today)]
        : lastDays(dayText(today)),
    asOf: dayText(today),
    months: [
      dayText(today.subtract(MAX_MONTHS - 1, 'month').startOf('month')),
      dayText(today.endOf('month')),
    ],
    branchIds: [],
    accountIds: [],
    search: '',
  };
}

export const isAsOf = (report: ReportType, { view }: Pick<StatementFilters, 'view'>) =>
  report === 'trial' && (view === 'standard' || view === 'byBranch');

export const hasPartner = (type: LedgerType) =>
  type === LEDGER.customer || type === LEDGER.supplier;

export const hasPartnerGroup = (type: LedgerType) =>
  hasPartner(type) || type === LEDGER.partnersOfAccount;

export const singleBranch = ({ view, branchId }: StatementFilters) =>
  view === 'byBranch' ? undefined : branchId;

export function ledgerPeriod(report: ReportType, filters: StatementFilters): Period {
  if (isAsOf(report, filters)) return lastDays(filters.asOf);
  return filters.view === 'byMonth' ? filters.months : filters.period;
}

const VIEW_URLS = {
  ledger: { byBranch: STATEMENT_API.ledgerByBranch },
  trial: { byBranch: STATEMENT_API.trialByBranch, byMonth: STATEMENT_API.trialByMonth },
  income: {
    byBranch: STATEMENT_API.incomeByBranch,
    byPeriod: STATEMENT_API.incomeByPeriod,
    byMonth: STATEMENT_API.incomeByMonth,
  },
  balance: { byBranch: STATEMENT_API.balanceByBranch },
};

const urlOf = (report: ReportType, view: string) =>
  (VIEW_URLS[report] as Record<string, string>)[view] ?? STATEMENT_API[report];

const listOf = (ids: number[]) => ids.join(',') || '0';

function ledgerParams({
  ledgerType,
  accountIds,
  accountId,
  partnerGroupId = 0,
  partner,
  search,
}: StatementFilters) {
  return {
    typeId: ledgerType,
    ...(ledgerType === LEDGER.account && { reffIds: listOf(accountIds) }),
    ...(ledgerType === LEDGER.partnersOfAccount && { chartOfAccId: accountId }),
    ...(hasPartner(ledgerType) && { reffId: partner?.Value ?? 0 }),
    ...(hasPartnerGroup(ledgerType) && { partnerGroupId, search: search.trim() || undefined }),
  };
}

export function toStatementRequest(report: ReportType, filters: StatementFilters) {
  const { view, asOf, branchId = 0, branchIds } = filters;
  const [fromDate, toDate] = isAsOf(report, filters)
    ? [TRIAL_START, asOf]
    : ledgerPeriod(report, filters);
  return {
    url: urlOf(report, view),
    params: {
      fromDate,
      toDate,
      ...(view === 'byBranch' ? { branchIds: listOf(branchIds) } : { branchId }),
      ...(report === 'ledger' && ledgerParams(filters)),
      ...(report === 'trial' && view !== 'byMonth' && { typeId: TRIAL_TYPE }),
      ...(report === 'trial' && view === 'openingClosing' && { viewById: 1 }),
    },
  };
}
