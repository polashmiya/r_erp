export interface DepartmentDto {
  DepartmentID: number;
  DepartmentCode: string;
  DepartmentName: string;
  Serial: number;
  ImageSource: string | null;
  IsActive: boolean;
  CategoryCount: number;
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

export interface DepartmentStatsDto {
  TotalDepartments: number;
  ActiveDepartments: number;
  InactiveDepartments: number;
  CategoriesMapped: number;
  ItemsUsingThisLevel: number;
}

export interface DepartmentRequestDto {
  AccountID: number;
  BusinessUnitID: number;
  DepartmentCode: string | null;
  DepartmentName: string;
  ImageSource: string | null;
  IsActive: boolean;
}

export interface DepartmentFormValues {
  DepartmentCode: string;
  DepartmentName: string;
}
