export interface LocationDto {
  LocationID: number;
  LocationName: string;
  LocationTypeID: number;
  LocationTypeName: string;
  LocationGroupID: number;
  LocationGroupName: string | null;
  AccountID: number;
  BusinessUnitID: number;
  BranchID: number;
  BranchName: string;
  WarehouseID: number;
  WarehouseName: string;
  Remarks: string | null;
  IsActive: boolean;
  CounterCount: number;
  CreatedByID: number;
  CreatedByName: string;
  CreatedAt: string;
  ModifiedByID: number | null;
  ModifiedByName: string | null;
  ModifiedAt: string | null;
}

export interface LocationLookupDto {
  LocationID: number;
  LocationName: string;
  LocationTypeID: number;
  LocationGroupID: number;
  LocationGroupName: string | null;
  BranchID: number;
  WarehouseID: number;
  IsActive: boolean;
}

export interface BranchDto {
  BranchID: number;
  BranchName: string;
  BranchCode: string;
}

export interface WarehouseDto {
  WarehouseID: number;
  WarehouseName: string;
  WarehouseCode: string;
}

export interface LocationRequestDto {
  AccountID: number;
  BusinessUnitID: number;
  BranchID: number;
  WarehouseID: number;
  LocationName: string;
  LocationTypeID: number;
  LocationGroupID: number | null;
  Remarks: string | null;
}

export interface LocationFormValues {
  LocationName: string;
  LocationTypeID?: number;
  LocationGroupID?: number | null;
  BranchID?: number;
  WarehouseID?: number;
  Remarks?: string | null;
}
