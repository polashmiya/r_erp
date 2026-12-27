import { useQuery } from '@tanstack/react-query';
import { toItems, type LookupItem } from '@/kits/lookups';
import { unitQueryKey, useUnitMutation, type SaveInput } from '@/kits/master-data';
import { get, post, type ApiError } from '@/shared/api';
import { useBu, type MenuModuleDto } from '@/shared/session';
import { NEW_ROLE_ID, USER_ROLE_API } from './constants';
import { toRolePermissions } from './permissions';
import type { AssignRoleDto, RoleDto, RoleFormValues, RoleRequestDto, RoleUserDto } from './types';

const KEY = 'user-role';

interface SaveRoleInput extends SaveInput<RoleDto, RoleFormValues> {
  modules: MenuModuleDto[];
}

export function toRoleRequest({ row, values, modules }: SaveRoleInput): RoleRequestDto {
  const RoleId = row?.RoleId ?? NEW_ROLE_ID;
  return {
    RoleId,
    RoleName: values.RoleName.trim(),
    RoleDescription: values.RoleDescription.trim() || null,
    RoleLevel: row?.RoleLevel ?? 0,
    IsActive: row?.IsActive ?? true,
    rolePermissions: toRolePermissions(modules, values.grants, RoleId),
  };
}

function useRoleQuery<T>(parts: unknown[], url: string, params?: object, gcTime?: number) {
  const bu = useBu();
  return useQuery<T, ApiError>({
    queryKey: unitQueryKey(bu, KEY, ...parts),
    queryFn: ({ signal }) => get<T>(url, params, { signal }),
    gcTime,
  });
}

export const useRoles = () => useRoleQuery<RoleDto[]>(['list'], USER_ROLE_API.list);

export const useRole = (id: number) =>
  useRoleQuery<RoleDto>(['details', id], USER_ROLE_API.details, { id }, 0);

export const useRolePermissions = (roleId: number) =>
  useRoleQuery<MenuModuleDto[]>(['permissions', roleId], USER_ROLE_API.permissions, { roleId }, 0);

export const useRoleMembers = (roleId: number) =>
  useRoleQuery<RoleUserDto[]>(['members', roleId], USER_ROLE_API.members, { roleId });

export const useAssignableUsers = () => useRoleQuery<RoleUserDto[]>(['users'], USER_ROLE_API.users);

export const useSaveRole = () =>
  useUnitMutation((_bu, input: SaveRoleInput) =>
    post(input.row ? USER_ROLE_API.edit : USER_ROLE_API.create, toRoleRequest(input)),
  );

export const useAssignRole = () =>
  useUnitMutation((_bu, input: AssignRoleDto) => post(USER_ROLE_API.assign, input));

export function useRoleOptions() {
  const { data, ...query } = useRoles();
  const items: LookupItem[] | undefined =
    data &&
    toItems(
      data,
      (role) => role.RoleId,
      (role) => role.RoleName,
    );
  return { ...query, data: items };
}
