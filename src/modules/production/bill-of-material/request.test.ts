import { describe, expect, it } from 'vitest';
import { bom, box, gold, stone, unit } from './fixtures';
import {
  newBom,
  newOutput,
  newOverhead,
  toBomCopy,
  toBomRequest,
  toBomValues,
  toMaterialLine,
  withoutMaterial,
} from './request';

const [goldLine, stoneLine, boxLine] = [gold, stone, box].map(toMaterialLine) as [
  ReturnType<typeof toMaterialLine>,
  ReturnType<typeof toMaterialLine>,
  ReturnType<typeof toMaterialLine>,
];

describe('BOM lines', () => {
  it('start with the tolerance of the item', () => {
    expect(goldLine).toMatchObject({ ItemId: 11, Quantity: null, TolerancePct: 3 });
    expect(goldLine).not.toHaveProperty('DefaultTolerancePct');
    expect(stoneLine.TolerancePct).toBeNull();
  });

  it('take the wastage from the first metal, else from the first material', () => {
    expect(newOutput('Wastage', [stoneLine, goldLine]).SourceItemId).toBe(11);
    expect(newOutput('Wastage', [boxLine, stoneLine]).SourceItemId).toBe(13);
    expect(newOutput('Wastage', []).SourceItemId).toBeNull();
    expect(newOutput('Scrap', [goldLine]).SourceItemId).toBeNull();
  });

  it('get their own key', () => {
    expect(newOverhead().key).not.toBe(newOverhead().key);
  });

  it('lose the wastage together with its material', () => {
    const wastage = newOutput('Wastage', [goldLine]);
    const scrap = newOutput('Scrap', []);
    expect(
      withoutMaterial({ materials: [goldLine, stoneLine], outputs: [wastage, scrap] }, 11),
    ).toEqual({ materials: [stoneLine], outputs: [scrap] });
  });
});

describe('toBomRequest', () => {
  it('sends only the design, or only the item with its type', () => {
    const target = { ItemTypeId: 3, item: box };
    expect(toBomRequest(unit, { ...newBom('Design'), ...target })).toMatchObject({
      AccountId: 1,
      BusinessUnitId: 2,
      DesignId: null,
      ItemTypeId: null,
      ItemId: null,
    });
    expect(toBomRequest(unit, { ...newBom('Item'), ...target })).toMatchObject({
      TargetType: 'Item',
      DesignId: null,
      ItemTypeId: 3,
      ItemId: 13,
    });
  });

  it('trims the name and sends pieces only for a stone', () => {
    const request = toBomRequest(unit, {
      ...newBom('Design'),
      BomName: '  ZZT  ',
      materials: [
        { ...goldLine, Quantity: 1, Pieces: 4 },
        { ...stoneLine, Quantity: 0.5, Pieces: 4 },
      ],
      overheads: [newOverhead()],
    });
    expect(request.BomName).toBe('ZZT');
    expect(request.Materials).toEqual([
      { ItemId: 11, Quantity: 1, Pieces: null, TolerancePct: 3, Remarks: null },
      { ItemId: 12, Quantity: 0.5, Pieces: 4, TolerancePct: null, Remarks: null },
    ]);
    expect(request.Overheads).toEqual([{ ChartOfAccId: 0, Basis: 'Unit', Rate: null }]);
  });

  it('sends a saved BOM back unchanged', () => {
    expect(toBomRequest(unit, toBomValues(bom))).toEqual({
      AccountId: 1,
      BusinessUnitId: 2,
      TargetType: 'Item',
      DesignId: null,
      ItemTypeId: 3,
      ItemId: 90,
      BomName: 'ZZT smoke',
      LotSize: 2,
      IsDefault: true,
      Materials: [{ ItemId: 11, Quantity: 1, Pieces: null, TolerancePct: 3, Remarks: 'x' }],
      Outputs: [
        {
          OutputType: 'Wastage',
          SourceItemId: 11,
          WastagePct: 5,
          ItemId: null,
          Quantity: null,
        },
        { OutputType: 'Scrap', SourceItemId: null, WastagePct: null, ItemId: 13, Quantity: 1 },
      ],
      Overheads: [{ ChartOfAccId: 29, Basis: 'Unit', Rate: 10 }],
    });
  });

  it('copies all but the name and the default mark', () => {
    const copy = toBomCopy(bom);
    expect(copy).toMatchObject({ BomName: '', IsDefault: false, LotSize: 2 });
    expect(copy.materials).toHaveLength(1);
    expect(copy.outputs).toHaveLength(2);
  });
});
