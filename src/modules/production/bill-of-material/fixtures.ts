import type { BusinessUnit } from '@/shared/session';
import type { BomDto, BomItemOptionDto, BomSummaryDto } from './types';

export const unit = { accountId: 1, businessUnitId: 2 } as BusinessUnit;

export const gold: BomItemOptionDto = {
  ItemId: 11,
  ItemCode: 'ZZT-G',
  ItemName: 'ZZT Gold',
  UomName: 'Gram',
  ItemTypeName: 'Raw Material',
  MaterialKind: 'Metal',
  MetalName: 'Gold',
  UnitCost: 100,
  DefaultTolerancePct: 3,
};

export const stone: BomItemOptionDto = {
  ...gold,
  ItemId: 12,
  ItemCode: 'ZZT-D',
  ItemName: 'ZZT Diamond',
  UomName: 'Carat',
  MaterialKind: 'Stone',
  MetalName: 'Diamond',
  DefaultTolerancePct: null,
};

export const box: BomItemOptionDto = {
  ...stone,
  ItemId: 13,
  ItemCode: 'ZZT-B',
  ItemName: 'ZZT Box',
  UomName: 'PCS',
  MaterialKind: null,
  MetalName: null,
};

export const summary: BomSummaryDto = {
  LotSize: 2,
  MaterialCost: 100,
  WastageCost: 5,
  RecoveryValue: 2,
  OverheadCost: 20,
  StdCostPerLot: 123,
  StdCostPerUnit: 61.5,
  HasWeight: true,
  NetMetal: 1,
  MetalWastage: 0.05,
  MetalToIssue: 1.05,
  StoneCarat: 0.5,
  StonePieces: 4,
  GrossWeightPerUnit: 0.55,
  StoneCent: '4S50C',
};

const result = { LineNumber: 1, Errors: [], Warnings: [], AverageCtPerPiece: null };

export const bom: BomDto = {
  BomId: 5,
  BomCode: 'BOM-ZZT',
  BomName: 'ZZT smoke',
  Target: {
    TargetType: 'Item',
    DesignId: null,
    ItemTypeId: 3,
    ItemTypeName: 'Finished',
    ItemId: 90,
    Code: 'ZZT-90',
    Name: 'ZZT Ring',
    ImagePath: null,
    LotUom: 'PCS',
  },
  Design: null,
  LotSize: 2,
  IsDefault: true,
  IsActive: true,
  Actions: {
    RunningJobCards: 0,
    IsInProduction: false,
    CanEdit: true,
    EditBlockedReason: null,
    CanSetDefault: false,
    SetDefaultBlockedReason: null,
    CanDelete: true,
    DeleteBlockedReason: null,
    CanDeactivate: true,
    DeactivateBlockedReason: null,
    InfoNote: null,
  },
  CreatedByName: 'ZZT',
  CreatedAt: '2026-12-30T10:00:00',
  ModifiedByName: '',
  ModifiedAt: null,
  Materials: [
    { ...gold, ...result, Quantity: 1, Pieces: null, TolerancePct: 3, Remarks: 'x', Amount: 100 },
  ],
  Outputs: [
    {
      LineNumber: 1,
      OutputType: 'Wastage',
      SourceItemId: 11,
      SourceItemCode: 'ZZT-G',
      WastagePct: 5,
      ItemId: null,
      ItemCode: null,
      ItemName: null,
      UomName: 'Gram',
      Quantity: 0.05,
      CostEffect: 5,
    },
    {
      LineNumber: 2,
      OutputType: 'Scrap',
      SourceItemId: null,
      SourceItemCode: null,
      WastagePct: null,
      ItemId: 13,
      ItemCode: 'ZZT-B',
      ItemName: 'ZZT Box',
      UomName: 'PCS',
      Quantity: 1,
      CostEffect: -2,
    },
  ],
  Overheads: [
    {
      LineNumber: 1,
      ChartOfAccId: 29,
      HeadCode: '01',
      HeadName: 'ZZT head',
      Basis: 'Unit',
      Rate: 10,
      Amount: 20,
      DriverText: '× 2 unit',
    },
  ],
  Summary: summary,
  Warnings: [],
};
