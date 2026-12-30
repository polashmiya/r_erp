import { describe, expect, it } from 'vitest';
import { mergeCsv, readCsv } from './csv-import';
import { stockItem, stockLine } from './fixtures';

const KEY = '2|2026-12-05';
const entries = (text: string) => [...readCsv('itemDispose', text).quantities];

describe('readCsv', () => {
  it('leaves out the heading and empty rows', () => {
    expect(entries('\uFEFFBarcode,Dispose qty\r\n880011,2\r\n\r\n ,3\r\n')).toEqual([
      ['880011', 2],
    ]);
    expect(entries('880011,2')).toEqual([['880011', 2]]);
  });

  it('reads quotes, semicolons and tabs, and adds up a code that comes twice', () => {
    expect(entries('"A ""1"", x",2\nB;0.1\nB\t0.2')).toEqual([
      ['A "1", x', 2],
      ['B', 0.3],
    ]);
  });

  it('tells which rows it skips', () => {
    const { quantities, skipped } = readCsv('itemDispose', 'A,1\nB,0\nC,\nD,"1,000"\nE,1.00001');
    expect([...quantities]).toEqual([['A', 1]]);
    expect(skipped.map(({ name, problem }) => [name, problem.key])).toEqual([
      ['B', 'noQty'],
      ['C', 'noQty'],
      ['D', 'noQty'],
      ['E', 'decimals'],
    ]);
  });

  it('takes 0 as a count but not a missing one', () => {
    const { quantities, skipped } = readCsv('stockAdjustment', 'A,0\nB,-1\nC,');
    expect([...quantities]).toEqual([['A', 0]]);
    expect(skipped.map(({ problem }) => problem.key)).toEqual(['noCount', 'noCount']);
  });
});

describe('mergeCsv', () => {
  const other = { ...stockItem, ItemId: 12, ItemCode: 'zzt-12', Barcode: null };
  const items = [stockItem, other];

  it('finds an item by barcode or code, whatever the case', () => {
    const rows = new Map([
      ['ZZT-12', 1],
      ['nope', 1],
    ]);
    const result = mergeCsv('itemDispose', [stockLine], rows, items, KEY);
    expect(result.lines.map((line) => [line.ItemId, line.Qty])).toEqual([
      [11, 2],
      [12, 1],
    ]);
    expect(result).toMatchObject({ added: 1, notFound: ['nope'], skipped: [] });
  });

  it('adds to a dispose line but not over the stock', () => {
    const one = mergeCsv('itemDispose', [stockLine], new Map([['880011', 1]]), items, KEY);
    expect(one.lines[0]).toMatchObject({ Qty: 3 });
    const two = mergeCsv('itemDispose', [stockLine], new Map([['880011', 2]]), items, KEY);
    expect(two.lines[0]).toMatchObject({ Qty: 2 });
    expect(two.skipped).toEqual([{ name: 'ZZT soap', problem: { key: 'overStock', max: 3 } }]);
  });

  it('adds up the barcode and the code of one item', () => {
    const rows = new Map([
      ['880011', 4],
      ['ZZT-11', 5],
    ]);
    const { lines, added } = mergeCsv('stockAdjustment', [], rows, items, KEY);
    expect(lines.map((line) => line.Qty)).toEqual([9]);
    expect(added).toBe(1);
  });

  it('replaces the count of an adjustment line', () => {
    const rows = new Map([['880011', 9]]);
    const { lines } = mergeCsv('stockAdjustment', [stockLine], rows, items, KEY);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ Qty: 9 });
  });
});
