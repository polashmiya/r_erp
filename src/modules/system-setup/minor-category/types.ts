export interface MinorCategoryDto {
  MinorCategoryID: number;
  MinorCategoryName: string;
  SubCategoryID: number;
  SubCategoryName: string;
  CategoryID: number;
  ImageSource: string | null;
  IsActive: boolean;
  ItemCount: number;
  AccountID: number;
  BusinessUnitID: number;
  CreatedByID: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedByID: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface MinorCategoryStatsDto {
  TotalMinorCategories: number;
  ActiveMinorCategories: number;
  InactiveMinorCategories: number;
  ItemsDirectlyTagged: number;
  ItemsUsingThisLevel: number;
}

export interface MinorCategoryRequestDto {
  AccountID: number;
  BusinessUnitID: number;
  SubCategoryID: number;
  MinorCategoryName: string;
  ImageSource: string | null;
  IsActive: boolean;
}

export interface MinorCategoryFormValues {
  CategoryID: number;
  SubCategoryID: number;
  MinorCategoryName: string;
}
