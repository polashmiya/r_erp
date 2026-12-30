import { describe, expect, it } from 'vitest';
import { toImportRows } from './import-sheet';
import type { DesignImportRowDto } from './types';

const headings: Record<keyof DesignImportRowDto, string[]> = {
  DesignCode: ['Design Code', 'কোড'],
  DesignName: ['Design Name', 'নাম'],
  ItemCategory: ['Item Category'],
  ItemSubCategory: ['Item Subcategory'],
  ItemMinorCategory: ['Item Minor Category'],
  RequiredMetals: ['Required Metals', 'ধাতু'],
  Status: ['Status'],
  SpecificationNotes: ['Specification Notes'],
};
const read = (table: string[][]) => toImportRows(table, (column) => headings[column]);

const EMPTY = {
  DesignCode: '',
  ItemCategory: '',
  ItemSubCategory: '',
  ItemMinorCategory: '',
  RequiredMetals: '',
  Status: '',
  SpecificationNotes: '',
};

describe('toImportRows', () => {
  it('finds the columns by heading, in any order, below a title row', () => {
    const table = [
      ['Designs'],
      ['Required Metals', 'Other', 'design name'],
      ['Gold, Ruby', 'x', 'ZZT ring'],
      ['', '', ''],
      ['Gold'],
    ];
    expect(read(table)).toEqual([
      { ...EMPTY, DesignName: 'ZZT ring', RequiredMetals: 'Gold, Ruby' },
      { ...EMPTY, DesignName: '', RequiredMetals: 'Gold' },
    ]);
  });

  it('knows the Bangla headings', () => {
    expect(
      read([
        ['নাম', 'ধাতু'],
        ['ZZT', 'Gold'],
      ]),
    ).toMatchObject([{ DesignName: 'ZZT', RequiredMetals: 'Gold' }]);
  });

  it('gives nothing without a name column', () => {
    expect(read([['Design Code'], ['ZZT-1']])).toBeNull();
    expect(read([])).toBeNull();
  });
});
