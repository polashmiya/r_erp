import type { Paged } from '@/shared/api';

export type AttributeKey =
  'Karat' | 'GoldColor' | 'Grade' | 'Alloy' | 'Origin' | 'Shape' | 'Clarity' | 'Color';

export type AttributeIds = Record<`${AttributeKey}AttrId`, number | null>;

export interface RangeValues {
  StdPurity: number | null;
  MinPurity: number | null;
  MaxPurity: number | null;
  SizeFromCt: number | null;
  SizeToCt: number | null;
  MmFrom: number | null;
  MmTo: number | null;
}

export type PurityValues = Pick<RangeValues, 'StdPurity' | 'MinPurity' | 'MaxPurity'>;

export interface MetalTypeOptionDto {
  MetalTypeId: number;
  MetalName: string;
  MetalCode: string;
  MeasureBasis: string;
  Kind: 'metal' | 'stone';
  PrimaryUomId: number | null;
  PrimaryUomName: string | null;
  SecondaryQty: string | null;
}

export type MetalType = Pick<
  MetalTypeOptionDto,
  'MetalTypeId' | 'MetalName' | 'MetalCode' | 'MeasureBasis'
>;

export interface MetalUseAsOptionDto {
  ItemTypeId: number;
  Name: string;
  ShortName: string;
}

export interface MetalAttributeDto {
  AttributeId: number;
  MetalTypeId: number;
  AttributeType: string;
  Value: string;
  Text: string;
  DefaultPurity: number | null;
  IsMixed: boolean;
  Aliases: string | null;
  DisplayOrder: number;
}

export interface MetalProfileLookupsDto {
  MetalTypes: MetalTypeOptionDto[];
  UseAsOptions: MetalUseAsOptionDto[];
  Attributes: MetalAttributeDto[];
}

export interface MetalProfileFilterOptionsDto {
  MetalTypeId: number;
  Karats: MetalAttributeDto[];
  GoldColors: MetalAttributeDto[];
  Grades: MetalAttributeDto[];
  Alloys: MetalAttributeDto[];
  Origins: MetalAttributeDto[];
  Shapes: MetalAttributeDto[];
  Clarities: MetalAttributeDto[];
  Colors: MetalAttributeDto[];
}

export interface MetalProfileDto
  extends MetalType, AttributeIds, RangeValues, Record<AttributeKey, string | null> {
  ProfileId: number;
  AccountId: number;
  BusinessUnitId: number;
  ProfileCode: string;
  ProfileName: string;
  UseAsItemTypeId: number;
  UseAs: string;
  UseAsShort: string;
  KaratText: string | null;
  IsMixed: boolean;
  ItemId: number | null;
  ItemCode: string | null;
  HasTransactions: boolean;
  IsActive: boolean;
  Status: string;
  IdentityLocked: boolean;
  CanDelete: boolean;
  CanActivate: boolean;
  CanDeactivate: boolean;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface MetalProfileListResultDto extends Paged<MetalProfileDto> {
  TypeTotalCount: number;
}

export interface MetalProfileRequestDto extends AttributeIds, RangeValues {
  AccountId: number;
  BusinessUnitId: number;
  MetalTypeId: number;
  UseAsItemTypeId: number;
  ProfileCode: string | null;
}

export type MetalProfileFormValues = Partial<
  Omit<MetalProfileRequestDto, 'AccountId' | 'BusinessUnitId'>
>;

export interface MetalProfileCheckDto {
  ProfileName: string;
  NextAutoCode: string | null;
  IsDuplicate: boolean;
  DuplicateProfileId: number | null;
  DuplicateProfileCode: string | null;
  DuplicateIsActive: boolean | null;
  DuplicateMessage: string | null;
  IsValid: boolean;
  Errors: string[];
}

export interface MetalProfileErrorsDto {
  Errors?: string[];
}

export interface MetalProfileHistoryDto {
  HistoryId: number;
  ActionType: string;
  OldStdPurity: number | null;
  OldMinPurity: number | null;
  OldMaxPurity: number | null;
  NewStdPurity: number | null;
  NewMinPurity: number | null;
  NewMaxPurity: number | null;
  OldMmFrom: number | null;
  OldMmTo: number | null;
  NewMmFrom: number | null;
  NewMmTo: number | null;
  Remarks: string | null;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string;
}
