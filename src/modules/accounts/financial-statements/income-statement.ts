import dayjs from 'dayjs';
import type { TFunction } from 'i18next';
import { roundAmount } from '@/kits/documents';
import { MONTH_FORMAT } from '@/kits/reports';
import { formatDate } from '@/shared/utils';
import { sectionsOf, totalLine } from './account-sections';
import { sumValues } from './tree';
import type {
  ComparedMonthRow,
  ComparedMonthsDto,
  ComparedPeriodDto,
  IncomeStatementDto,
  Statement,
  StatementColumn,
  StatementFilters,
  StatementLine,
  StatementOptions,
} from './types';

export function buildIncomeStatement(
  income: IncomeStatementDto,
  filters: StatementFilters,
  options: StatementOptions,
  t: TFunction,
): Statement {
  const section = sectionsOf('income', filters, options, t);
  const discounts = Array.isArray(income.discountAllowed)
    ? income.discountAllowed
    : [{ officeName: null, discountAllowed: income.discountAllowed }];
  const total = (key: string, value: number) => totalLine(key, t(`statement.${key}`), value);
  const plain = (key: string, value: number): StatementLine => ({
    ...total(key, value),
    kind: 'line',
  });

  return {
    columns: [{ key: 'amount', title: t('statement.amount'), isLink: true }],
    lines: [
      ...section('revenue', income.salesRevenueList),
      {
        ...plain(
          'discountAllowed',
          discounts.reduce((sum, row) => sum + row.discountAllowed, 0),
        ),
        items: discounts
          .filter((row) => row.officeName && row.discountAllowed)
          .map((row, index) => ({
            key: `discountAllowed/${index}`,
            kind: 'part',
            depth: 1,
            name: row.officeName!,
            values: [roundAmount(row.discountAllowed)],
          })),
      },
      plain('netSales', income.netSales),
      ...section('costOfGoods', income.costOfGoodsSoldList, { sign: -1 }),
      total('grossIncome', income.grossProfit),
      ...section('expense', income.operatingExpense),
      total('totalExpense', income.totalOperatingExpense),
      total('operatingIncome', income.incomeFromOperation),
      ...section('otherIncome', income.otherIncome).map((group) => ({
        ...group,
        name: t('statement.otherGroup', { name: group.name }),
      })),
      total('totalOtherIncome', income.totalOtherIncome),
    ],
    total: { name: t('statement.netIncome'), values: [roundAmount(income.netIncome)] },
  };
}

interface ComparedRow {
  name: string;
  serial: number;
  isSubtotal: boolean;
  values: number[];
}

function toComparison(columns: StatementColumn[], rows: ComparedRow[]): Statement {
  const ordered = rows.toSorted((a, b) => a.serial - b.serial);
  const lines = ordered.map((row, index): StatementLine => ({
    key: String(row.serial),
    kind: row.isSubtotal ? 'total' : 'line',
    depth: 0,
    name: row.name,
    values: row.isSubtotal
      ? sumValues([
          { values: columns.map(() => 0) },
          ...ordered.slice(0, index).filter((above) => !above.isSubtotal),
        ])
      : row.values.map(roundAmount),
  }));
  const shown = lines.filter((line) => line.kind === 'total' || line.values.some(Boolean));
  return { columns, lines: shown.some((line) => line.kind === 'line') ? shown : [] };
}

export function comparedPeriods([from, to]: [string, string]) {
  const before = (start: dayjs.Dayjs, end: dayjs.Dayjs) =>
    [start.subtract(end.diff(start, 'day'), 'day'), start.subtract(1, 'day')] as const;
  const current = [dayjs(from), dayjs(to)] as const;
  const previous = before(...current);
  return [current, previous, before(...previous)];
}

export const buildPeriodComparison = (
  rows: ComparedPeriodDto[],
  { period }: StatementFilters,
  t: TFunction,
): Statement =>
  toComparison(
    comparedPeriods(period).map((dates, index) => ({
      key: String(index),
      title: t(`statement.period_${index}`, {
        period: dates.map((date) => formatDate(date)).join(' – '),
      }),
    })),
    rows.map((row) => ({
      name: row.headName,
      serial: row.serialNo,
      isSubtotal: row.isSubtotal,
      values: [row.currentAmount, row.previousAmount, row.beforePreviousAmount],
    })),
  );

const MONTH_KEY = /^([A-Za-z]+)-(\d{4})$/;

export function buildMonthComparison(answer: ComparedMonthsDto[], t: TFunction): Statement {
  const [{ header, financialData } = {}] = answer;
  const months = (JSON.parse(header || '[]') as { Header: string }[]).flatMap(({ Header }) => {
    const [, month, year] = MONTH_KEY.exec(Header) ?? [];
    return month ? [{ key: Header, date: dayjs(`${month} 1, ${year}`) }] : [];
  });
  const rows = (JSON.parse(financialData || '[]') as ComparedMonthRow[]).map((row) => {
    const values = months.map(({ key }) => Number(row[key] ?? 0));
    return {
      name: row.HeadName,
      serial: row.SerialNo,
      isSubtotal: row.isSubtotal,
      values: [...values, values.reduce((sum, value) => sum + value, 0)],
    };
  });
  return toComparison(
    [
      ...months.map(({ key, date }) => ({ key, title: formatDate(date, MONTH_FORMAT) })),
      { key: 'total', title: t('table.total') },
    ],
    rows,
  );
}
