import { describe, expect, it } from 'vitest';
import { formatDate } from '@/shared/utils';
import { accountOf, filtersOf, noOptions, t } from './fixtures';
import {
  buildIncomeStatement,
  buildMonthComparison,
  buildPeriodComparison,
  comparedPeriods,
} from './income-statement';

const income = {
  salesRevenueList: [accountOf({ amount: 100 }), accountOf({ chartOfAccId: 2 })],
  costOfGoodsSoldList: [accountOf({ amount: 40 })],
  operatingExpense: [accountOf({ amount: 15 })],
  otherIncome: [accountOf({ amount: 5 })],
  discountAllowed: 10,
  netSales: 90,
  grossProfit: 50,
  totalOperatingExpense: 15,
  incomeFromOperation: 35,
  totalOtherIncome: 5,
  netIncome: 40,
};

const month = (row: object) => ({ HeadId: 1, isInfo: false, isSubtotal: false, ...row });

describe('buildIncomeStatement', () => {
  it('follows the statement from sales to net income', () => {
    const { lines, total } = buildIncomeStatement(income, filtersOf(), noOptions, t);

    expect(lines.map((line) => [line.name, ...line.values])).toEqual([
      ['ZZT group', 100],
      ['statement.discountAllowed', 10],
      ['statement.netSales', 90],
      ['ZZT group', -40],
      ['statement.grossIncome', 50],
      ['ZZT group', 15],
      ['statement.totalExpense', 15],
      ['statement.operatingIncome', 35],
      ['statement.otherGroup ZZT group', 5],
      ['statement.totalOtherIncome', 5],
    ]);
    expect(total).toEqual({ name: 'statement.netIncome', values: [40] });
  });

  it('adds the discount of every branch', () => {
    const { lines } = buildIncomeStatement(
      {
        ...income,
        discountAllowed: [
          { officeName: 'ZZT north', discountAllowed: 7 },
          { officeName: 'ZZT south', discountAllowed: 3 },
        ],
      },
      filtersOf({ view: 'byBranch' }),
      noOptions,
      t,
    );
    const discount = lines.find((line) => line.key === 'discountAllowed')!;

    expect(discount.values).toEqual([10]);
    expect(discount.items?.map((item) => [item.name, ...item.values])).toEqual([
      ['ZZT north', 7],
      ['ZZT south', 3],
    ]);
  });
});

describe('comparisons', () => {
  it('uses the same earlier periods as the server', () => {
    const texts = comparedPeriods(['2026-10-01', '2026-10-31']).map((dates) =>
      dates.map((date) => formatDate(date)).join(' – '),
    );
    expect(texts).toEqual([
      '1 Oct 2026 – 31 Oct 2026',
      '1 Sep 2026 – 30 Sep 2026',
      '3 Aug 2026 – 31 Aug 2026',
    ]);
  });

  it('counts the subtotals and leaves out the empty rows', () => {
    const row = { headId: 1, isSubtotal: false, previousAmount: 0, beforePreviousAmount: 0 };
    const { lines } = buildPeriodComparison(
      [
        { ...row, headName: 'Gross', serialNo: 3, currentAmount: 0, isSubtotal: true },
        { ...row, headName: 'Sales', serialNo: 1, currentAmount: 90, previousAmount: 20 },
        { ...row, headName: 'Cost', serialNo: 2, currentAmount: -40 },
        { ...row, headName: 'Tax', serialNo: 4, currentAmount: 0 },
        { ...row, headName: 'Net', serialNo: 5, currentAmount: 0, isSubtotal: true },
      ],
      filtersOf(),
      t,
    );
    expect(lines.map((line) => [line.name, ...line.values])).toEqual([
      ['Sales', 90, 20, 0],
      ['Cost', -40, 0, 0],
      ['Gross', 50, 20, 0],
      ['Net', 50, 20, 0],
    ]);
  });

  it('reads the months from the header and adds a total', () => {
    const headers = ['HeadId', 'HeadName', 'CurrentAmount', 'September-2026', 'October-2026'];
    const { columns, lines } = buildMonthComparison(
      [
        {
          header: JSON.stringify(headers.map((Header) => ({ Header }))),
          financialData: JSON.stringify([
            month({ HeadName: 'Sales', SerialNo: 1, 'October-2026': 60, 'September-2026': 3.5 }),
            month({ HeadName: 'Cost', SerialNo: 2, 'October-2026': -10 }),
            month({ HeadName: 'Gross', SerialNo: 3, isSubtotal: true }),
          ]),
        },
      ],
      t,
    );
    expect(columns.map((column) => column.title)).toEqual(['Sep 2026', 'Oct 2026', 'table.total']);
    expect(lines.map((line) => line.values)).toEqual([
      [3.5, 60, 63.5],
      [0, -10, -10],
      [3.5, 50, 53.5],
    ]);
  });

  it('is empty when nothing was posted', () => {
    expect(buildMonthComparison([], t).lines).toEqual([]);
    expect(buildPeriodComparison([], filtersOf(), t).lines).toEqual([]);
  });
});
