import dayjs from 'dayjs';
import type { TFunction } from 'i18next';
import { roundAmount } from '@/kits/documents';
import { LEDGER } from '@/kits/ledger';
import { MONTH_FORMAT } from '@/kits/reports';
import { formatDate } from '@/shared/utils';
import { TRIAL_GROUP_ORDER, TRIAL_SECTIONS } from './constants';
import { ledgerPeriod, singleBranch } from './request';
import { sumValues, toParts, toTree, trialSteps, type TreeItem } from './tree';
import type {
  Statement,
  StatementColumn,
  StatementFilters,
  StatementLine,
  StatementOptions,
  TrialPartnerDto,
  TrialRowDto,
} from './types';

const MONTH_KEY = /^(.+)_(\d{4})_Debit$/;

const monthsOf = (row?: TrialRowDto) =>
  Object.keys(row ?? {}).flatMap((key) => {
    const [, month, year] = MONTH_KEY.exec(key) ?? [];
    return month ? [{ key: `${month}_${year}`, title: `${month} 1, ${year}` }] : [];
  });

type Month = ReturnType<typeof monthsOf>[number];

function columnsOf(view: string, months: Month[], t: TFunction): StatementColumn[] {
  const column = (key: string, isLink = false) => ({ key, title: t(`statement.${key}`), isLink });
  if (view === 'openingClosing')
    return [column('opening'), column('debit'), column('credit'), column('closing', true)];
  if (view === 'byMonth')
    return [
      column('opening'),
      ...months.flatMap(({ key, title }) =>
        (['debit', 'credit'] as const).map((side) => ({
          key: `${key}_${side}`,
          title: `${formatDate(dayjs(title), MONTH_FORMAT)} ${t(`statement.${side}`)}`,
        })),
      ),
      column('closing', true),
    ];
  return [column('debit', true), column('credit', true)];
}

function valuesOf(row: TrialRowDto | TrialPartnerDto, view: string, months: Month[]): number[] {
  const opening = row.numDebitOpening - row.numCreditOpening;
  const closing = row.numDebitClosing - row.numCreditClosing;
  if (view === 'openingClosing')
    return [opening, row.numDebit, row.numCredit, closing].map(roundAmount);
  if (view === 'byMonth') {
    const inMonths = months.flatMap(({ key }) => [
      row[`${key}_Debit`] ?? 0,
      row[`${key}_Credit`] ?? 0,
    ]);
    return [opening, ...inMonths, closing].map(roundAmount);
  }
  const net = roundAmount(row.numDebit - row.numCredit);
  return [Math.max(net, 0), Math.max(-net, 0)];
}

const hasBalance = (row: TrialRowDto) =>
  !!(
    row.numDebit ||
    row.numCredit ||
    row.numDebitOpening ||
    row.numCreditOpening ||
    row.numDebitClosing ||
    row.numCreditClosing
  );

const partnersOf = (row: TrialRowDto) => JSON.parse(row.PartnerGL || '[]') as TrialPartnerDto[];

const orderOf = (line: StatementLine) => {
  const place = TRIAL_GROUP_ORDER.indexOf(Number(line.key.split('/').at(-1)));
  return place < 0 ? TRIAL_GROUP_ORDER.length : place;
};

export function buildTrialBalance(
  rows: TrialRowDto[],
  filters: StatementFilters,
  { showZero }: StatementOptions,
  t: TFunction,
): Statement {
  const { view } = filters;
  const months = view === 'byMonth' ? monthsOf(rows[0]) : [];
  const period = ledgerPeriod('trial', filters);

  const items = rows
    .filter((row) => hasBalance(row) || (showZero && view !== 'standard' && row.isAvailable))
    .map((row): TreeItem => {
      const key = `${row.ChartOfAccId}-${row.OfficeId ?? 0}`;
      return {
        steps: trialSteps(row),
        account: {
          key,
          code: row.ChartOfAccCode,
          name: row.ChartOfAccName,
          detail: row.OfficeName,
          values: valuesOf(row, view, months),
          items: toParts(
            partnersOf(row).map((partner) => ({
              name: partner.PartnerGroupName,
              values: valuesOf(partner, view, months),
            })),
            key,
            t('statement.noGroup'),
          ),
          ledger: {
            typeId: LEDGER.account,
            id: row.ChartOfAccId,
            name: row.ChartOfAccName,
            code: row.ChartOfAccCode,
            branchId: row.OfficeId || singleBranch(filters),
            period,
          },
        },
      };
    });

  const groups = toTree('trial', items).sort((a, b) => orderOf(a) - orderOf(b));
  const sections = Object.entries(TRIAL_SECTIONS).map(([key, ids]) => ({
    key,
    members: groups.filter((group) => ids.some((id) => group.key === `trial/${id}`)),
  }));
  const lines = groups.flatMap((group) => {
    const section = sections.find(({ members }) => members.at(-1) === group);
    if (!section) return [group];
    const total: StatementLine = {
      key: section.key,
      kind: 'total',
      depth: 0,
      name: t(`statement.${section.key}`),
      values: sumValues(section.members),
    };
    return [group, total];
  });

  const totals = sumValues(groups);
  const [debit = 0, credit = 0] = view === 'openingClosing' ? totals.slice(1) : totals;
  return {
    columns: columnsOf(view, months, t),
    lines,
    total: { name: t('statement.grandTotal'), values: totals },
    difference: view === 'byMonth' ? 0 : roundAmount(debit - credit),
  };
}
