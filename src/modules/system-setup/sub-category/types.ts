export interface SubCategoryDto {
  SubCategoryID: number;
  SubCategoryName: string;
  CategoryID: number;
  CategoryName: string;
  ImageSource: string | null;
  IsActive: boolean;
  MinorCategoryCount: number;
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

export interface SubCategoryStatsDto {
  TotalSubCategories: number;
  ActiveSubCategories: number;
  InactiveSubCategories: number;
  MinorCategoriesMapped: number;
  ItemsUsingThisLevel: number;
}

export interface SubCategoryRequestDto {
  AccountID: number;
  BusinessUnitID: number;
  CategoryID: number;
  SubCategoryName: string;
  ImageSource: string | null;
  IsActive: boolean;
}

export interface SubCategoryFormValues {
  DepartmentID: number;
  CategoryID: number;
  SubCategoryName: string;
}
