export interface CategoryDto {
  CategoryID: number;
  CategoryCode: string;
  CategoryName: string;
  DepartmentID: number;
  DepartmentName: string;
  ImageSource: string | null;
  IsActive: boolean;
  SubCategoryCount: number;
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

export interface CategoryStatsDto {
  TotalCategories: number;
  ActiveCategories: number;
  InactiveCategories: number;
  SubCategoriesMapped: number;
  ItemsUsingThisLevel: number;
}

export interface CategoryRequestDto {
  AccountID: number;
  BusinessUnitID: number;
  DepartmentID: number;
  CategoryCode: string;
  CategoryName: string;
  ImageSource: string | null;
  IsActive: boolean;
}

export interface CategoryFormValues {
  DepartmentID: number;
  CategoryCode: string;
  CategoryName: string;
}
