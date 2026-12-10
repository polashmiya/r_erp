export interface Me {
  UserId: number;
  UserLoginId: string;
  UserFirstName: string;
  Email: string;
  RoleId: number;
  RoleName: string;
  AccountID: number;
  BusinessUnitID: number;
  BranchID: number;
  IsBackupOperator: boolean;
}

export interface MenuFeatureDto {
  FeatureID: number;
  FeatureName: string;
  FeatureLocation: string;
  ModuleID: number;
  SubModuleID: number;
  IsView: number;
  IsCreate: boolean;
  IsEdit: number;
  IsDelete: number;
  Remarks: string | null;
}

export interface MenuSubModuleDto {
  SubModuleID: number;
  SubModuleName: string;
  ModuleID: number;
  SubModuleIcon: string | null;
  Location: string | null;
  SubModuleSerial: number | null;
  Remarks: string | null;
  Features: MenuFeatureDto[];
}

export interface MenuModuleDto {
  ModuleID: number;
  ModuleName: string;
  ModuleIcon: string | null;
  ModuleSerial: number | null;
  Location: string | null;
  Remarks: string | null;
  SubModules: MenuSubModuleDto[];
}

export interface UserAccessScopeDto {
  AccountId: number;
  AccountName?: string;
  BusinessUnitId: number;
  BusinessUnitName: string;
  BusinessUnitAddress?: string;
  BranchId?: number;
  BranchName?: string;
  WarehouseId?: number;
  WarehouseName?: string;
}

export interface BusinessUnit {
  key: string;
  accountId: number;
  businessUnitId: number;
  name: string;
  accountName: string;
  address: string;
}

export interface FeatureAccess {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}
