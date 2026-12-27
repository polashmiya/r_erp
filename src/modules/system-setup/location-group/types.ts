export interface LocationGroupDto {
  LocationGroupID: number;
  LocationGroupName: string;
  LocationTypeID: number;
  LocationTypeName: string;
  AccountID: number;
  BusinessUnitID: number;
  IsActive: boolean;
  LocationCount: number;
  CreatedByID: number;
  CreatedByName: string;
  CreatedAt: string;
  ModifiedByID: number | null;
  ModifiedByName: string | null;
  ModifiedAt: string | null;
}

export interface LocationGroupLookupDto {
  LocationGroupID: number;
  LocationGroupName: string;
  LocationTypeID: number;
  IsActive: boolean;
}

export interface LocationTypeDto {
  LocationTypeID: number;
  LocationTypeName: string;
  Description: string | null;
}

export interface LocationGroupRequestDto {
  AccountID: number;
  BusinessUnitID: number;
  LocationGroupName: string;
  LocationTypeID: number;
}

export interface LocationGroupFormValues {
  LocationGroupName: string;
  LocationTypeID?: number;
}
