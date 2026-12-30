import { expect, it } from 'vitest';
import { purchaseReceived as report } from './reports/purchase-received';
import { drillValues, toAnalysisRequest, usedValues } from './request';
import type { AnalysisValues } from './types';

const values: AnalysisValues = {
  period: ['2026-09-01', '2026-09-30'],
  view: 'category',
  mode: 'summary',
  group: 'supplier',
  measure: 4,
  min: 100,
  branchIds: [1, 3],
  categoryIds: [7],
  supplierIds: [5],
};
const paging = { page: 2, pageSize: 50 };

it('sends the filters of the chosen view and leaves out the others', () => {
  const request = toAnalysisRequest(report, usedValues(report, values), paging);
  expect(request).toMatchObject({
    branchIds: '1,3',
    categoryIds: '7',
    supplierIds: '',
    grnIds: '',
    viewByTypeId: 4,
    groupByTypeId: 1,
    filterByTypeId: 4,
    filterByMinValue: 100,
    filterByMaxValue: 1_000_000_000_000,
    fromDate: '2026-09-01',
    toDate: '2026-09-30',
    isDetails: false,
    pageNumber: 2,
    pageSize: 50,
  });
});

it('drops a group that the view does not know, and a limit without a measure', () => {
  const used = usedValues(report, { ...values, group: 'item', measure: undefined });
  expect(used).not.toHaveProperty('group');
  expect(toAnalysisRequest(report, used, paging)).toMatchObject({
    groupByTypeId: 0,
    filterByTypeId: 0,
    filterByMinValue: -1_000_000_000_000,
  });
});

it('opens one row with the same place and period, without group and limit', () => {
  const used = usedValues(report, values);
  expect(drillValues(used, 9, 'summary')).toEqual({
    period: values.period,
    view: 'document',
    mode: 'summary',
    branchIds: [1, 3],
    categoryIds: [9],
  });
  expect(drillValues(used, 9, 'details')).toMatchObject({ view: 'category', mode: 'details' });
});
