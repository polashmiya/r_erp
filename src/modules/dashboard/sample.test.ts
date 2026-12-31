import { describe, expect, it } from 'vitest';
import { changeOf, changeTone } from './change';
import { PERIODS, sampleOf } from './sample';

const total = (rows: { value: number }[]) => rows.reduce((sum, row) => sum + row.value, 0);

describe('dashboard sample data', () => {
  it.each(PERIODS)('adds up for %s', (period) => {
    const data = sampleOf(period);
    expect(data.trend.now).toHaveLength(data.trend.labels.length);
    expect(data.trend.past).toHaveLength(data.trend.labels.length);
    expect(total(data.payments)).toBeCloseTo(data.sales);
    expect(total(data.channels)).toBeCloseTo(data.sales);
    expect(total(data.categories)).toBeCloseTo(data.sales);
    expect(data.branches.reduce((sum, row) => sum + row.now, 0)).toBeCloseTo(data.sales);
  });

  it('compares with the period before', () => {
    expect(changeOf(110, 100)).toBe(10);
    expect(changeOf(5, 0)).toBe(0);
    expect([changeTone(4), changeTone(4, true), changeTone(0)]).toEqual([
      'success',
      'danger',
      'neutral',
    ]);
  });
});
