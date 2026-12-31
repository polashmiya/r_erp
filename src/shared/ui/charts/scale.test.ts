import { describe, expect, it } from 'vitest';
import { columnPath, labelEvery, linePath, niceTicks } from './scale';

describe('chart scale', () => {
  it('picks round ticks that hold every value', () => {
    expect(niceTicks(0, 690)).toEqual([0, 200, 400, 600, 800]);
    expect(niceTicks(-30, 70)).toEqual([-50, -25, 0, 25, 50, 75]);
    expect(niceTicks(0, 0)).toEqual([0, 0.25]);
  });

  it('leaves labels out when they would touch', () => {
    expect(labelEvery(['1 Dec', '31 Dec'], 80)).toBe(1);
    expect(labelEvery(['1 Dec', '31 Dec'], 12)).toBe(5);
  });

  it('draws a line and a column', () => {
    expect(linePath([[0, 10]])).toBe('M0,10');
    expect(
      linePath([
        [0, 10],
        [10, 0],
      ]),
    ).toBe('M0,10 C5,10 5,0 10,0');
    expect(columnPath(0, 10, 20, 0)).toBe('M0,20 V4 Q0,0 4,0 H6 Q10,0 10,4 V20 Z');
  });
});
