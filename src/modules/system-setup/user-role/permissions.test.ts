import { describe, expect, it } from 'vitest';
import type { MenuFeatureDto, MenuModuleDto } from '@/shared/session';
import { toRoleRequest } from './api';
import {
  checkState,
  filterModules,
  grantKeys,
  moduleFeatures,
  setGrants,
  toGrants,
  toRolePermissions,
} from './permissions';
import type { RoleDto } from './types';

const feature = (
  id: number,
  name: string,
  flags: Partial<MenuFeatureDto> = {},
): MenuFeatureDto => ({
  FeatureID: id,
  FeatureName: name,
  FeatureLocation: `/${id}`,
  ModuleID: 1,
  SubModuleID: 1,
  IsView: 0,
  IsCreate: false,
  IsEdit: 0,
  IsDelete: 0,
  Remarks: null,
  ...flags,
});

const module = (id: number, name: string, group: string, features: MenuFeatureDto[]) =>
  ({
    ModuleID: id,
    ModuleName: name,
    ModuleIcon: null,
    ModuleSerial: id,
    Location: null,
    Remarks: null,
    SubModules: [
      {
        SubModuleID: id,
        SubModuleName: group,
        ModuleID: id,
        SubModuleIcon: null,
        Location: null,
        SubModuleSerial: 1,
        Remarks: null,
        Features: features,
      },
    ],
  }) satisfies MenuModuleDto;

const setup = module(1, 'System Setup', 'Item Management', [
  feature(10, 'Department', { IsView: 1, IsCreate: true }),
  feature(11, 'Category'),
]);
const reports = module(2, 'Reports', 'Sales', [feature(20, 'Item Ledger', { IsDelete: 1 })]);
const modules = [setup, reports];

describe('permission tree', () => {
  it('reads the mixed number and boolean flags', () => {
    expect(toGrants(modules)).toEqual(['10:view', '10:create', '20:delete']);
  });

  it('tells whether all, some or none of a group is allowed', () => {
    const grants = new Set(toGrants(modules));
    expect(checkState(grants, grantKeys(moduleFeatures(setup)))).toBe('some');
    expect(checkState(grants, grantKeys(moduleFeatures(setup), ['edit']))).toBe('none');
    expect(checkState(grants, ['10:view', '10:create'])).toBe('all');
  });

  it('sets and clears a whole column without touching other rights', () => {
    const viewAll = grantKeys(moduleFeatures(setup), ['view']);
    const on = setGrants(toGrants(modules), viewAll, true);
    expect(on.toSorted()).toEqual(['10:create', '10:view', '11:view', '20:delete']);
    expect(setGrants(on, viewAll, false)).toEqual(['10:create', '20:delete']);
  });

  it('finds screens by screen, group or module name', () => {
    const found = (text: string) =>
      filterModules(modules, text)
        .flatMap(moduleFeatures)
        .map((row) => row.FeatureName);
    expect(found('ledger')).toEqual(['Item Ledger']);
    expect(found('item')).toEqual(['Department', 'Category', 'Item Ledger']);
    expect(found('reports')).toEqual(['Item Ledger']);
    expect(found('nothing')).toEqual([]);
  });

  it('sends every screen with the types the server uses', () => {
    const rows = toRolePermissions(modules, ['10:view', '11:create'], 7);
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ RoleId: 7, FeatureId: 10, CanView: 1, CanCreate: false });
    expect(rows[1]).toMatchObject({ FeatureId: 11, CanView: 0, CanCreate: true, CanEdit: 0 });
  });
});

describe('toRoleRequest', () => {
  const values = { RoleName: ' Cashier ', RoleDescription: ' ', grants: [] };

  it('creates with id 0 and level 0', () => {
    expect(toRoleRequest({ values, modules: [] })).toEqual({
      RoleId: 0,
      RoleName: 'Cashier',
      RoleDescription: null,
      RoleLevel: 0,
      IsActive: true,
      rolePermissions: [],
    });
  });

  it('keeps the level and status the form does not show', () => {
    const row = { RoleId: 7, RoleLevel: 100, IsActive: false } as RoleDto;
    const body = toRoleRequest({ row, values, modules: [] });
    expect(body).toMatchObject({ RoleId: 7, RoleLevel: 100, IsActive: false });
  });
});
