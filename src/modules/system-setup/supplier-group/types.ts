export interface SupplierGroupDto {
  GroupId: number;
  GroupName: string;
  IsActive: boolean;
  SupplierCount: number;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface SupplierGroupStatsDto {
  TotalGroups: number;
  ActiveGroups: number;
  InactiveGroups: number;
  SuppliersMapped: number;
  SuppliersWithoutGroup: number;
}

export interface SupplierGroupLookupDto {
  Id: number;
  Name: string;
  Code: string | null;
  Extra: string | null;
}

export interface SupplierGroupRequestDto {
  GroupName: string;
  IsActive: boolean;
}

export interface SupplierGroupFormValues {
  GroupName: string;
}
