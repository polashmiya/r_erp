export interface RoleDto {
  RoleId: number;
  RoleName: string;
  RoleDescription: string | null;
  RoleLevel: number;
  IsActive: boolean;
  CreatedBy: number;
  CreatedByName: string;
  CreatedDate: string;
  LastUpdatedBy: number;
  LastUpdatedByName: string;
  LastUpdatedDate: string;
}

export interface RolePermissionDto {
  RolePermissionId: number;
  RoleId: number;
  FeatureId: number;
  FeatureName: string;
  CanView: number;
  CanCreate: boolean;
  CanEdit: number;
  CanDelete: number;
  CanExport: boolean;
}

export interface RoleRequestDto {
  RoleId: number;
  RoleName: string;
  RoleDescription: string | null;
  RoleLevel: number;
  IsActive: boolean;
  rolePermissions: RolePermissionDto[];
}

export interface RoleFormValues {
  RoleName: string;
  RoleDescription: string;
  grants: string[];
}

export interface RoleUserDto {
  UserId: number;
  UserLoginId: string;
  UserFirstName: string | null;
  UserName: string | null;
  Email: string;
  RoleId: number;
  RoleName: string;
  IsActive: boolean;
}

export interface AssignRoleDto {
  RoleId: number;
  RoleName: string;
  UserIds: number[];
}

export interface AssignFormValues {
  UserIds: number[];
}
