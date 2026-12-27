export interface CustomerGroupDto {
  GroupId: number;
  GroupName: string;
  IsActive: boolean;
  CustomerCount: number;
  CreatedById: number;
  CreatedByName: string;
  CreatedAt: string | null;
  ModifiedById: number;
  ModifiedByName: string;
  ModifiedAt: string | null;
}

export interface CustomerGroupStatsDto {
  TotalGroups: number;
  ActiveGroups: number;
  InactiveGroups: number;
  CustomersMapped: number;
  CustomersWithoutGroup: number;
}

export interface CustomerGroupLookupDto {
  Id: number;
  Name: string;
  Code: string | null;
  Extra: string | null;
}

export interface CustomerGroupRequestDto {
  GroupName: string;
  IsActive: boolean;
}

export interface CustomerGroupFormValues {
  GroupName: string;
}
