import type { ScopeMode, ScopeValue } from './scope';

export interface UserRow {
  id: number;
  full_name: string;
  username: string;
  email: string;
  role: string;
  roleId: number;
  phoneNumber: string | null;
  isActive: boolean;
  isLocked: boolean;
  lastLoginDate: string | null;
}

export interface UserListResponse {
  data: UserRow[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserSummaryDto {
  totalUserCount: number;
  totalActiveUserCount: number;
  totalLockedUserCount: number;
  newThisWeekCount: number;
}

export interface AccessScopeDto {
  AccountId: number;
  BusinessUnitId: number;
  BranchId: number;
  WarehouseId: number;
  AccountName: string;
  BusinessUnitName: string;
  BranchName: string;
  WarehouseName: string;
}

export interface AccessScopeRequest {
  BusinessUnitMode: ScopeMode;
  BranchMode: ScopeMode;
  WarehouseMode: ScopeMode;
  AccessScopes: AccessScopeDto[];
}

export interface UserDetailsDto extends AccessScopeRequest {
  UserId: number;
  UserLoginId: string;
  AccountID: number;
  BusinessUnitID: number;
  UserFirstName: string | null;
  UserLastName: string | null;
  UserName: string | null;
  Email: string;
  PhoneNumber: string | null;
  RoleId: number;
  RoleName: string;
  IsActive: boolean;
  IsLocked: boolean;
  ExpiryDate: string | null;
  LastPasswordChangedDate: string | null;
  LastLoginDate: string | null;
}

interface UserRequestBase extends AccessScopeRequest {
  UserLoginId: string;
  UserFirstName: string;
  UserLastName: string;
  UserName: string;
  Email: string;
  PhoneNumber: string;
  RoleId: number;
  RoleName: string;
  ExpiryDate: string | null;
  MustChangePassword: boolean;
  IsActive: boolean;
  IsLocked: boolean;
}

export interface UserCreateDto extends UserRequestBase {
  AccountID: number;
  BusinessUnitID: number;
  ConfirmPassword: string;
}

export type UserUpdateDto = UserRequestBase;

export interface ResetPasswordDTO {
  UserId: number;
  NewPassword: string;
}

export interface UserFormValues {
  UserLoginId: string;
  UserFirstName: string;
  UserLastName: string;
  Email: string;
  PhoneNumber: string;
  RoleId?: number;
  ConfirmPassword: string;
  ExpiryDate: string | null;
  MustChangePassword: boolean;
  IsActive: boolean;
  IsLocked: boolean;
  scope: ScopeValue;
}

export interface ScopeTreeDto {
  BusinessUnits: { Id: number; Name: string; AccountId: number; AccountName: string }[];
  Branches: { Id: number; BusinessUnitId: number; Name: string }[];
  Warehouses: { Id: number; BranchId: number; Name: string }[];
}

export interface ScopeHistoryDto {
  Version: number;
  GrantedAt: string;
  GrantedBy: string;
  RevokedAt: string | null;
  RevokedBy: string | null;
  IsCurrent: boolean;
  BusinessUnitMode: ScopeMode;
  BranchMode: ScopeMode;
  WarehouseMode: ScopeMode;
  BusinessUnitCount: number;
  BranchCount: number;
  WarehouseCount: number;
  Items: { BusinessUnitName: string; BranchName: string; WarehouseName: string }[];
}
