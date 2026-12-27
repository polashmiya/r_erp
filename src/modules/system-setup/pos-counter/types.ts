export interface PosCounterRowDto {
  CounterID: number;
  CounterCode: string;
  CounterName: string;
  BranchID: number;
  BranchName: string;
  WarehouseID: number;
  WarehouseName: string;
  LocationID: number | null;
  LocationName: string | null;
  MessageID: number | null;
  MessageText: string | null;
  UserCount: number;
  UserNames: string;
  IsActive: boolean;
  CreatedByID: number;
  CreatedByName: string;
  CreatedAt: string | null;
}

export interface CounterUserDto {
  UserID: number;
  EmployeeID: number;
  UserName: string;
  RoleName: string | null;
  BranchID: number;
  BranchName: string;
}

export interface AssignableUserDto extends CounterUserDto {
  AssignedCounterCount: number;
  IsAssigned: boolean;
}

export interface PosCounterDetailsDto extends PosCounterRowDto {
  AccountID: number;
  BusinessUnitID: number;
  PolicyID: number | null;
  PolicyName: string | null;
  ModifiedByID: number | null;
  ModifiedByName: string | null;
  ModifiedAt: string | null;
  Users: CounterUserDto[];
}

export interface PosCounterStatsDto {
  TotalCounters: number;
  ActiveCounters: number;
  InactiveCounters: number;
  AssignedUsers: number;
  ActiveCountersWithoutUser: number;
}

export interface PosCounterLookupDto {
  CounterID: number;
  CounterCode: string;
  CounterName: string;
  BranchID: number;
  BranchName: string;
  IsActive: boolean;
}

export interface CounterMessageOptionDto {
  MessageID: number;
  MessageText: string;
  BranchID: number;
}

export interface PosCounterRequestDto {
  AccountID: number;
  BusinessUnitID: number;
  CounterName: string;
  BranchID: number;
  WarehouseID: number;
  LocationID: number | null;
  MessageID: number;
  IsActive: boolean;
  UserIds: number[];
}

export interface AssignCounterUsersResultDto {
  CounterID: number;
  UserCount: number;
  Added: number;
  Removed: number;
}

export interface AssignUsersFormValues {
  UserIds: number[];
}

export interface PosCounterFormValues extends AssignUsersFormValues {
  CounterName: string;
  BranchID?: number;
  WarehouseID?: number;
  LocationID?: number;
  MessageID?: number;
  IsActive: boolean;
}
