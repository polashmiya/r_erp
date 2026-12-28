import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import {
  createPagedList,
  unitParams,
  unitQueryKey,
  useUnitMutation,
  type SaveInput,
} from '@/kits/master-data';
import { ApiError, get, http, post, put, type Paged } from '@/shared/api';
import { useBu, type BusinessUnit } from '@/shared/session';
import { LOGIN_ID_PREFIX, LOGIN_ID_TIME, USER_API } from './constants';
import { toScopeRequest } from './scope';
import type {
  ResetPasswordDTO,
  ScopeHistoryDto,
  ScopeTreeDto,
  UserCreateDto,
  UserDetailsDto,
  UserFormValues,
  UserListResponse,
  UserRow,
  UserSummaryDto,
  UserUpdateDto,
} from './types';

const KEY = 'user';

export interface SaveUserInput extends SaveInput<UserDetailsDto, UserFormValues> {
  roleName: string;
  tree: ScopeTreeDto;
}

const typed = (next: string, loaded?: string) => (next === loaded ? next : next.trim());

export function toUserUpdate({ row, values, roleName, tree }: SaveUserInput): UserUpdateDto {
  const UserFirstName = values.UserFirstName.trim();
  const UserLastName = values.UserLastName.trim();
  return {
    UserLoginId: typed(values.UserLoginId, row?.UserLoginId),
    UserFirstName,
    UserLastName,
    UserName: `${UserFirstName} ${UserLastName}`.trim(),
    Email: typed(values.Email, row?.Email),
    PhoneNumber: values.PhoneNumber.trim(),
    RoleId: values.RoleId ?? 0,
    RoleName: roleName,
    ExpiryDate: values.ExpiryDate,
    MustChangePassword: values.MustChangePassword,
    IsActive: values.IsActive,
    IsLocked: values.IsLocked,
    ...toScopeRequest(tree, values.scope, row),
  };
}

export const toUserCreate = (bu: BusinessUnit, input: SaveUserInput): UserCreateDto => ({
  ...toUserUpdate(input),
  AccountID: bu.accountId,
  BusinessUnitID: bu.businessUnitId,
  ConfirmPassword: input.values.ConfirmPassword,
});

export const toUserPage = (body: UserListResponse): Paged<UserRow> => ({
  Items: body.data,
  TotalCount: body.totalCount,
  Page: body.page,
  PageSize: body.pageSize,
  TotalPages: body.totalPages,
});

export const fieldErrors = (error: unknown) =>
  Object.entries((error instanceof ApiError && error.data) || {}).flatMap(([name, messages]) =>
    Array.isArray(messages) && typeof messages[0] === 'string'
      ? [{ name, errors: messages as string[] }]
      : [],
  );

export const newLoginId = () =>
  `${LOGIN_ID_PREFIX}${dayjs().format(LOGIN_ID_TIME)}${100 + Math.floor(Math.random() * 900)}`;

export const userApi = createPagedList<UserRow>({
  key: KEY,
  list: async (bu, { search, status, page, pageSize, filters }, signal) => {
    const { data } = await http.get<UserListResponse>(USER_API.list, {
      params: {
        ...unitParams(bu),
        search,
        roleFilter: filters.role,
        statusFilter: filters.lock ?? status,
        page,
        pageSize,
      },
      signal,
    });
    return toUserPage(data);
  },
  counts: async (bu) => {
    const summary = await get<UserSummaryDto>(USER_API.summary, unitParams(bu));
    const { totalUserCount: all, totalActiveUserCount: active } = summary;
    return { all, active, inactive: all - active - summary.totalLockedUserCount };
  },
  setStatus: (_bu, { row, isActive }) =>
    post(USER_API.setActive, { UserIds: [row.id], IsActive: isActive }),
});

export const useSetUserLock = () =>
  useUnitMutation((_bu, { row, isLock }: { row: UserRow; isLock: boolean }) =>
    post(USER_API.setLock, { UserIds: [row.id], IsLock: isLock }),
  );

export const useResetPassword = () =>
  useUnitMutation((_bu, body: ResetPasswordDTO) => post<void>(USER_API.resetPassword, body));

export const useSaveUser = () =>
  useUnitMutation((bu, input: SaveUserInput) =>
    input.row
      ? put<void>(USER_API.edit, toUserUpdate(input), { params: { userId: input.row.UserId } })
      : post<void>(USER_API.create, toUserCreate(bu, input)),
  );

export function useUser(id: number) {
  const bu = useBu();
  return useQuery<UserDetailsDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'details', id),
    queryFn: ({ signal }) => get<UserDetailsDto>(USER_API.details, { id }, { signal }),
    gcTime: 0,
  });
}

export function useScopeTree(accountId?: number) {
  const bu = useBu();
  return useQuery<ScopeTreeDto, ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'scope-tree', accountId),
    queryFn: ({ signal }) => get<ScopeTreeDto>(USER_API.scopeTree, { accountId }, { signal }),
    enabled: !!accountId,
  });
}

export function useScopeHistory(id: number) {
  const bu = useBu();
  return useQuery<ScopeHistoryDto[], ApiError>({
    queryKey: unitQueryKey(bu, KEY, 'scope-history', id),
    queryFn: ({ signal }) => get<ScopeHistoryDto[]>(USER_API.scopeHistory, { id }, { signal }),
  });
}
