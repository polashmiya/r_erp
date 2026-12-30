import type { UploadFile } from 'antd';
import type { IMPORT_COLUMNS } from './constants';

export interface GoldLookupDto {
  Id: number;
  Name: string;
  Code: string | null;
}

export interface MetalDto {
  MetalId: number;
  MetalName: string;
  DisplayOrder: number;
  IsSystem: boolean;
  IsActive: boolean;
  MeasureBasis: string | null;
}

export type DesignMetal = Pick<MetalDto, 'MetalId' | 'MetalName' | 'MeasureBasis'>;

export interface DesignMetalDto extends DesignMetal {
  ApproxWeight: number | null;
  ApproxPieces: number | null;
  StoneCentCode: string | null;
}

export interface DesignDto {
  DesignId: number;
  AccountId: number;
  BusinessUnitId: number;
  DesignCode: string;
  DesignName: string;
  ItemCategoryId: number;
  ItemCategoryName: string;
  ItemSubCategoryId: number;
  ItemSubCategoryName: string;
  ItemMinorCategoryId: number;
  ItemMinorCategoryName: string;
  SpecificationNotes: string | null;
  ImagePath: string | null;
  IsActive: boolean;
  ItemId: number | null;
  IsItemLinked: boolean;
  MetalIds: number[];
  Metals: DesignMetalDto[];
  StoneCentCode: string | null;
  EstGrossWeight: number | null;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface DesignApproxAmountDto {
  MetalId: number;
  ApproxWeight: number | null;
  ApproxPieces: number | null;
}

export interface DesignRequestDto {
  AccountId: number;
  BusinessUnitId: number;
  DesignCode: string | null;
  DesignName: string;
  ItemCategoryId: number;
  ItemSubCategoryId: number;
  ItemMinorCategoryId: number;
  MetalIds: number[];
  ApproxAmounts: DesignApproxAmountDto[];
  SpecificationNotes: string | null;
  IsActive: boolean;
}

export interface DesignFormValues {
  DesignCode: string;
  DesignName: string;
  ItemCategoryId?: number;
  ItemSubCategoryId?: number;
  ItemMinorCategoryId?: number;
  metals: DesignApproxAmountDto[];
  SpecificationNotes: string;
  IsActive: boolean;
  image: UploadFile[];
}

export type DesignFilters = Record<
  'itemCategoryId' | 'itemSubCategoryId' | 'itemMinorCategoryId' | 'metalId',
  string | null
>;

export interface DesignStatsDto {
  TotalCount: number;
  ActiveCount: number;
  InactiveCount: number;
  SubCategoriesCovered: number;
}

export interface DesignSettingsDto {
  ItemLinkEnabled: boolean;
}

export interface DesignCodeCheckDto {
  Code: string;
  IsAuto: boolean;
  IsValid: boolean;
  Exists: boolean;
  Message: string;
  NextAutoCode: string | null;
}

export type DesignImportRowDto = Record<keyof typeof IMPORT_COLUMNS, string>;

export interface DesignImportRowResultDto {
  RowNumber: number;
  IsValid: boolean;
  Message: string;
  DesignCode: string | null;
  DesignName: string;
  ItemCategoryName: string;
  ItemSubCategoryName: string;
  ItemMinorCategoryName: string;
  Metals: string[];
  IsActive: boolean;
  SpecificationNotes: string | null;
  DesignId: number | null;
}

export interface DesignImportResultDto {
  Committed: boolean;
  TotalRows: number;
  ValidRows: number;
  InvalidRows: number;
  ImportedCount: number;
  Rows: DesignImportRowResultDto[];
}
