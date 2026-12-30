import { describe, expect, it } from 'vitest';
import { disposeDetails } from './fixtures';
import { lineColumns } from './line-columns';
import { formatsOf, savedSums, totalRows } from './totals';
import type { ItemDisposeHeaderDto } from './types';

const t = ((key: string, values?: { qty?: string }) =>
  values?.qty ? `${key} ${values.qty}` : key) as unknown as Parameters<typeof totalRows>[0];

const dispose = disposeDetails.Header;
const line = disposeDetails.Items[0]!;
const adjustment: ItemDisposeHeaderDto = { ...dispose, AdjustmentTypeId: 28 };
const NO_SYMBOL = { symbol: false };

const cells = (header: ItemDisposeHeaderDto, changes = {}) =>
  Object.fromEntries(
    lineColumns(t, header, NO_SYMBOL).map(({ key, valueOf, noteOf }) => [
      key,
      [valueOf({ ...line, ...changes }), noteOf?.({ ...line, ...changes }) || ''].join('|'),
    ]),
  );

describe('formatsOf', () => {
  it('shows a plus only for a stock adjustment', () => {
    const { qty, money } = formatsOf('stockAdjustment');
    expect([qty(6), qty(-6), qty(0)]).toEqual(['+6', '-6', '0']);
    expect([money(7.5, NO_SYMBOL), money(-7.5, NO_SYMBOL)]).toEqual(['+7.50', '-7.50']);
    expect(money(7.5)).toMatch(/^\D* \+7\.50$/);
    expect(formatsOf('itemDispose').qty(6)).toBe('6');
  });
});

describe('totalRows', () => {
  it('ends with the cost and adds the counted stock of an adjustment', () => {
    const labels = (header: ItemDisposeHeaderDto, kind: 'itemDispose' | 'stockAdjustment') =>
      totalRows(t, kind, savedSums(header)).map(([label]) => label);
    expect(labels(dispose, 'itemDispose')).toEqual([
      'document.sectionItems',
      'itemDispose.qty',
      'itemDispose.sales',
      'itemDispose.cost',
    ]);
    expect(labels(adjustment, 'stockAdjustment')).toEqual([
      'document.sectionItems',
      'stockChange.systemStock',
      'stockChange.physicalStock',
      'stockAdjustment.qty',
      'stockAdjustment.sales',
      'stockAdjustment.cost',
    ]);
  });
});

describe('lineColumns', () => {
  it('tells what else waits to go out until a dispose is approved', () => {
    expect(cells(dispose)).toMatchObject({
      stock: '5|stockChange.reservedIs 2',
      qty: '2|',
      after: '3|',
      cost: '201.00|',
    });
    expect(cells({ ...dispose, Status: 'Approved' }).stock).toBe('5|');
  });

  it('tells when the stock moved after the count of an adjustment', () => {
    expect(cells(adjustment)).toMatchObject({ systemStock: '5|', physicalStock: '2|', qty: '-2|' });
    expect(cells(adjustment, { CurrentStock: 7 }).systemStock).toBe('5|stockChange.nowIs 7');
  });
});
