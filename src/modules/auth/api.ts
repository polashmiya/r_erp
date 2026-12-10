import { useQuery } from '@tanstack/react-query';
import { get, isApiError, post, type RequestOptions } from '@/shared/api';
import type { Me, MenuModuleDto, UserAccessScopeDto } from '@/shared/session';
import { AUTH_API } from './constants';
import type {
  ChangePasswordDto,
  ChangePasswordResult,
  ForgotPasswordDto,
  LoginApiResult,
  LoginDto,
  LoginOptions,
  ResetPasswordDto,
  SecretLoginResult,
  SwitchBusinessUnitDto,
} from './types';

const anonymous: RequestOptions = { allowUnauthorized: true };

const DEFAULT_LOGIN_OPTIONS: LoginOptions = {
  SecretLoginEnabled: false,
  LoginPage: null,
  DisplayName: null,
};

export const authApi = {
  loginOptions: () =>
    get<LoginOptions>(AUTH_API.loginOptions, undefined, anonymous).catch((error: unknown) => {
      if (isApiError(error) && [401, 404].includes(error.status)) return DEFAULT_LOGIN_OPTIONS;
      throw error;
    }),
  login: (dto: LoginDto) => post<LoginApiResult>(AUTH_API.login, dto, anonymous),
  verifySecretCode: (code: string) =>
    post<unknown>(AUTH_API.verifySecretCode, { Code: code }, anonymous),
  secretLogin: (dto: LoginDto) => post<SecretLoginResult>(AUTH_API.secretLogin, dto, anonymous),
  me: (options?: RequestOptions) => get<Me>(AUTH_API.me, undefined, options),
  menu: (options?: RequestOptions) => get<MenuModuleDto[]>(AUTH_API.menu, undefined, options),
  scopes: (options?: RequestOptions) =>
    get<UserAccessScopeDto[]>(AUTH_API.scopes, undefined, options),
  switchBusinessUnit: (dto: SwitchBusinessUnitDto) => post<Me>(AUTH_API.switchBusinessUnit, dto),
  keepAlive: () => post<unknown>(AUTH_API.keepAlive),
  logout: () => post<unknown>(AUTH_API.logout, undefined, anonymous),
  changePassword: (dto: ChangePasswordDto) =>
    post<ChangePasswordResult>(AUTH_API.changePassword, dto, anonymous),
  forgotPassword: (dto: ForgotPasswordDto) =>
    post<unknown>(AUTH_API.forgotPassword, dto, anonymous),
  resetPassword: (dto: ResetPasswordDto) => post<unknown>(AUTH_API.resetPassword, dto, anonymous),
};

export function useLoginOptions() {
  return useQuery({
    queryKey: ['auth', 'login-options'],
    queryFn: authApi.loginOptions,
    staleTime: Infinity,
  });
}
