import type { DesignDto, DesignMetalDto } from './types';

export const gold: DesignMetalDto = {
  MetalId: 1,
  MetalName: 'Gold',
  MeasureBasis: 'Purity',
  ApproxWeight: 12.5,
  ApproxPieces: null,
  StoneCentCode: null,
};

export const ruby: DesignMetalDto = {
  MetalId: 8,
  MetalName: 'Ruby',
  MeasureBasis: 'Grade',
  ApproxWeight: 0.5,
  ApproxPieces: 10,
  StoneCentCode: '10P-50C',
};

export const design: DesignDto = {
  DesignId: 7,
  AccountId: 1,
  BusinessUnitId: 2,
  DesignCode: 'ZZT-D7',
  DesignName: 'ZZT ring',
  ItemCategoryId: 3,
  ItemCategoryName: 'Ornaments',
  ItemSubCategoryId: 4,
  ItemSubCategoryName: 'Ring',
  ItemMinorCategoryId: 5,
  ItemMinorCategoryName: 'Bridal',
  SpecificationNotes: null,
  ImagePath: '/zzt/ring.png',
  IsActive: false,
  ItemId: null,
  IsItemLinked: false,
  MetalIds: [1, 8],
  Metals: [gold, ruby],
  StoneCentCode: '10P-50C',
  EstGrossWeight: 12.6,
  CreatedById: 1,
  CreatedByName: 'ZZT user',
  CreatedAt: '2026-12-01T10:00:00',
  ModifiedById: 1,
  ModifiedByName: 'ZZT user',
  ModifiedAt: null,
};
