import type { MenuFeatureDto, MenuModuleDto } from '@/shared/session';
import type { RolePermissionDto } from './types';

export const PERMISSION_ACTIONS = ['view', 'create', 'edit', 'delete'] as const;

export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];

export type CheckState = 'all' | 'some' | 'none';

const grantKey = (featureId: number, action: PermissionAction) => `${featureId}:${action}`;

export const grantKeys = (
  features: MenuFeatureDto[],
  actions: readonly PermissionAction[] = PERMISSION_ACTIONS,
) => features.flatMap((feature) => actions.map((action) => grantKey(feature.FeatureID, action)));

export const moduleFeatures = (module: MenuModuleDto) =>
  module.SubModules.flatMap((subModule) => subModule.Features);

export const toGrants = (modules: MenuModuleDto[]) =>
  modules.flatMap(moduleFeatures).flatMap((feature) => {
    const allowed: Record<PermissionAction, boolean> = {
      view: feature.IsView > 0,
      create: feature.IsCreate,
      edit: feature.IsEdit > 0,
      delete: feature.IsDelete > 0,
    };
    return grantKeys(
      [feature],
      PERMISSION_ACTIONS.filter((action) => allowed[action]),
    );
  });

export function checkState(grants: ReadonlySet<string>, keys: string[]): CheckState {
  const on = keys.filter((key) => grants.has(key)).length;
  if (on === 0) return 'none';
  return on === keys.length ? 'all' : 'some';
}

export function setGrants(grants: string[], keys: string[], on: boolean) {
  const changed = new Set(keys);
  const rest = grants.filter((key) => !changed.has(key));
  return on ? [...rest, ...keys] : rest;
}

export function filterModules(modules: MenuModuleDto[], search: string): MenuModuleDto[] {
  const text = search.trim().toLowerCase();
  const matches = (name: string) => name.toLowerCase().includes(text);
  if (!text) return modules;

  return modules.flatMap((module) => {
    if (matches(module.ModuleName)) return [module];
    const SubModules = module.SubModules.flatMap((subModule) => {
      if (matches(subModule.SubModuleName)) return [subModule];
      const Features = subModule.Features.filter((feature) => matches(feature.FeatureName));
      return Features.length ? [{ ...subModule, Features }] : [];
    });
    return SubModules.length ? [{ ...module, SubModules }] : [];
  });
}

export function toRolePermissions(
  modules: MenuModuleDto[],
  grants: string[],
  roleId: number,
): RolePermissionDto[] {
  const granted = new Set(grants);
  return modules.flatMap(moduleFeatures).map((feature) => {
    const can = (action: PermissionAction) => granted.has(grantKey(feature.FeatureID, action));
    return {
      RolePermissionId: 0,
      RoleId: roleId,
      FeatureId: feature.FeatureID,
      FeatureName: feature.FeatureName,
      CanView: Number(can('view')),
      CanCreate: can('create'),
      CanEdit: Number(can('edit')),
      CanDelete: Number(can('delete')),
      CanExport: false,
    };
  });
}
