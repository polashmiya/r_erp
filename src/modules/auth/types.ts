import type { Me, UserAccessScopeDto } from '@/shared/session';

export interface LoginDto {
  UserLoginId: string;
  Password: string;
  RememberMe: boolean;
}

export interface LoginApiResult {
  MustChangePassword: boolean;
  IsBackupOperator: boolean;
  User: Me | null;
  BusinessUnits: UserAccessScopeDto[];
  ErrorField: 'UserLoginId' | 'Password' | null;
  RemainingAttempts: number | null;
}

export interface LoginOptions {
  SecretLoginEnabled: boolean;
  LoginPage: string | null;
  DisplayName: string | null;
}

export interface SecretLoginResult {
  RedirectUrl?: string;
  Restart?: boolean;
}

export interface SwitchBusinessUnitDto {
  AccountId: number;
  BusinessUnitId: number;
}

export interface ChangePasswordDto {
  CurrentPassword: string;
  NewPassword: string;
  ConfirmPassword: string;
}

export interface ChangePasswordResult {
  SuccessMessage: string;
  RedirectUrl?: string;
}

export interface ForgotPasswordDto {
  Email: string;
}

export interface ResetPasswordDto {
  Token: string;
  NewPassword: string;
  ConfirmPassword: string;
}
