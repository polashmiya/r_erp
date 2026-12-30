import type { BASES, OUTPUT_TYPES, TARGET_TYPES } from './constants';

export type TargetType = (typeof TARGET_TYPES)[number];
export type OutputType = (typeof OUTPUT_TYPES)[number];
export type Basis = (typeof BASES)[number];
export type MaterialKind = 'Metal' | 'Stone' | null;

export interface BomSettingsDto {
  DesignEnabled: boolean;
}

export interface BomStatsDto {
  TotalCount: number;
  ActiveCount: number;
  InactiveCount: number;
  DefaultCount: number;
}

export interface BomItemTypeOptionDto {
  ItemTypeId: number;
  ItemTypeName: string;
}

export interface BomHeadOptionDto {
  ChartOfAccId: number;
  Code: string;
  Name: string;
  GroupName: string;
}

export interface BomTargetDto {
  TargetType: TargetType;
  DesignId: number | null;
  ItemTypeId: number | null;
  ItemTypeName: string | null;
  ItemId: number | null;
  Code: string;
  Name: string;
  ImagePath: string | null;
  LotUom: string;
}

export interface BomActionStateDto {
  RunningJobCards: number;
  IsInProduction: boolean;
  CanEdit: boolean;
  EditBlockedReason: string | null;
  CanSetDefault: boolean;
  SetDefaultBlockedReason: string | null;
  CanDelete: boolean;
  DeleteBlockedReason: string | null;
  CanDeactivate: boolean;
  DeactivateBlockedReason: string | null;
  InfoNote: string | null;
}

export interface BomListRowDto {
  BomId: number;
  BomCode: string;
  BomName: string;
  Target: BomTargetDto;
  LotSize: number;
  MaterialCount: number;
  StdCostPerUnit: number;
  GrossWeightPerUnit: number | null;
  StoneCent: string;
  IsDefault: boolean;
  IsActive: boolean;
  UpdatedAt: string;
  UpdatedByName: string;
  Actions: BomActionStateDto;
}

export interface BomDesignCardDto {
  DesignId: number;
  DesignCode: string;
  DesignName: string;
  ImagePath: string | null;
  CategoryName: string;
  SubCategoryName: string;
  MinorCategoryName: string;
  RequiredMetals: string[];
}

export interface BomItemDto {
  ItemId: number;
  ItemCode: string;
  ItemName: string;
  UomName: string;
}

interface BomMaterialItem extends BomItemDto {
  ItemTypeName: string;
  MaterialKind: MaterialKind;
  MetalName: string | null;
  UnitCost: number;
}

export interface BomItemOptionDto extends BomMaterialItem {
  DefaultTolerancePct: number | null;
}

export interface BomMaterialRequestDto {
  ItemId: number;
  Quantity: number | null;
  Pieces: number | null;
  TolerancePct: number | null;
  Remarks: string | null;
}

export interface BomOutputRequestDto {
  OutputType: OutputType;
  SourceItemId: number | null;
  WastagePct: number | null;
  ItemId: number | null;
  Quantity: number | null;
}

export interface BomOverheadRequestDto {
  ChartOfAccId: number;
  Basis: Basis;
  Rate: number | null;
}

export interface BomRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  TargetType: TargetType;
  DesignId: number | null;
  ItemTypeId: number | null;
  ItemId: number | null;
  BomName: string;
  LotSize: number | null;
  IsDefault: boolean;
  Materials: BomMaterialRequestDto[];
  Outputs: BomOutputRequestDto[];
  Overheads: BomOverheadRequestDto[];
}

export interface BomMaterialLineDto extends BomMaterialItem, BomMaterialRequestDto {
  LineNumber: number;
  Quantity: number;
  Amount: number;
  AverageCtPerPiece: number | null;
  Errors: string[];
  Warnings: string[];
}

export interface BomOutputLineDto extends BomOutputRequestDto {
  LineNumber: number;
  SourceItemCode: string | null;
  ItemCode: string | null;
  ItemName: string | null;
  UomName: string;
  Quantity: number;
  CostEffect: number;
}

export interface BomOverheadLineDto extends BomOverheadRequestDto {
  LineNumber: number;
  HeadCode: string;
  HeadName: string;
  Rate: number;
  Amount: number;
  DriverText: string;
}

export interface BomSummaryDto {
  LotSize: number;
  MaterialCost: number;
  WastageCost: number;
  RecoveryValue: number;
  OverheadCost: number;
  StdCostPerLot: number;
  StdCostPerUnit: number;
  HasWeight: boolean;
  NetMetal: number;
  MetalWastage: number;
  MetalToIssue: number;
  StoneCarat: number;
  StonePieces: number;
  GrossWeightPerUnit: number;
  StoneCent: string;
}

export interface BomCalculationDto {
  Materials: BomMaterialLineDto[];
  Outputs: BomOutputLineDto[];
  Overheads: BomOverheadLineDto[];
  Summary: BomSummaryDto;
  Warnings: string[];
}

export interface BomPreviewDto extends BomCalculationDto {
  Errors: string[];
  SuggestedName: string;
}

export interface BomDto extends BomCalculationDto {
  BomId: number;
  BomCode: string;
  BomName: string;
  Target: BomTargetDto;
  Design: BomDesignCardDto | null;
  LotSize: number;
  IsDefault: boolean;
  IsActive: boolean;
  Actions: BomActionStateDto;
  CreatedByName: string;
  CreatedAt: string;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export type MaterialLine = BomMaterialItem & BomMaterialRequestDto;

export type OutputLine = Omit<BomOutputRequestDto, 'ItemId'> & {
  key: number;
  item: BomItemDto | null;
};

export type OverheadLine = Omit<BomOverheadRequestDto, 'ChartOfAccId'> & {
  key: number;
  ChartOfAccId: number | null;
};

export interface BomFormValues {
  targetType: TargetType;
  design?: BomDesignCardDto;
  ItemTypeId?: number;
  item?: BomItemDto;
  BomName: string;
  LotSize: number | null;
  IsDefault: boolean;
  materials: MaterialLine[];
  outputs: OutputLine[];
  overheads: OverheadLine[];
}

export type BomFilters = Record<'targetType' | 'defaultOnly', string | null>;
