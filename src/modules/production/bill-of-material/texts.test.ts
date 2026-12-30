import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';
import { formatMoney } from '@/shared/utils';
import { summary } from './fixtures';
import { amountText, costRows, lotText, unitText, weightRows } from './texts';

const t = ((key: string, values?: object) =>
  values ? `${key} ${Object.values(values).join(' ')}` : key) as unknown as TFunction;

describe('units and amounts', () => {
  it('shortens gram and carat only', () => {
    expect(unitText('Gram')).toBe('g');
    expect(unitText(' CARAT ')).toBe('ct');
    expect(unitText('PCS')).toBe('pcs');
    expect(unitText()).toBe('');
  });

  it('shows weights with 3 decimals and a lot as it was typed', () => {
    expect(amountText(0.5, 'Carat')).toBe('0.500 ct');
    expect(lotText(1, 'PCS')).toBe('1 pcs');
    expect(lotText(2.25, 'KG')).toBe('2.25 kg');
  });
});

describe('summary rows', () => {
  it('ends the cost with the cost of one unit', () => {
    const rows = costRows(t, summary, 'PCS');
    expect(rows).toHaveLength(6);
    expect(rows[4]?.label).toBe('bom.lotCost 2 pcs');
    expect(rows[5]).toEqual({ label: 'bom.unitCost pcs', value: formatMoney(61.5), strong: true });
  });

  it('leaves out wastage and stones that are not there', () => {
    expect(weightRows(t, summary, 'PCS').map((row) => row.value)).toEqual([
      '1.000 g',
      '0.050 g',
      '1.050 g',
      'bom.stonesValue 4 0.500 ct',
      '4S50C',
      '0.550 g',
    ]);
    const plain = { ...summary, MetalWastage: 0, StonePieces: 0, StoneCarat: 0, StoneCent: '' };
    expect(weightRows(t, plain, 'PCS')).toHaveLength(3);
  });
});
