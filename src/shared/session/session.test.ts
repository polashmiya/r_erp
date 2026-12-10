import { describe, expect, it } from 'vitest';
import { pickUnit, toBusinessUnits } from './business-units';
import { buildAccess, findAccess } from './permissions';
import type { MenuModuleDto, UserAccessScopeDto } from './types';

const menu: MenuModuleDto[] = [
  {
    ModuleID: 1,
    ModuleName: 'System Setup',
    ModuleIcon: 'ri-settings-3-line',
    ModuleSerial: 1,
    Location: null,
    Remarks: null,
    SubModules: [
      {
        SubModuleID: 4,
        SubModuleName: 'Item Configuration',
        ModuleID: 1,
        SubModuleIcon: null,
        Location: null,
        SubModuleSerial: 2,
        Remarks: null,
        Features: [
          {
            FeatureID: 31,
            FeatureName: 'Unit of Measurement',
            FeatureLocation: '/SystemSetup/UnitOfMeasurement/Index',
            ModuleID: 1,
            SubModuleID: 4,
            IsView: 1,
            IsCreate: true,
            IsEdit: 1,
            IsDelete: 0,
            Remarks: null,
          },
        ],
      },
    ],
  },
];

describe('permissions', () => {
  const access = buildAccess(menu);

  it('turns mixed 0/1 and boolean flags into booleans', () => {
    expect(findAccess(access, '/SystemSetup/UnitOfMeasurement/Index')).toEqual({
      view: true,
      create: true,
      edit: true,
      delete: false,
    });
  });

  it('matches without caring about case or a trailing slash', () => {
    expect(findAccess(access, '/systemsetup/unitofmeasurement/index/')?.view).toBe(true);
  });

  it('gives child paths the flags of their menu entry', () => {
    expect(findAccess(access, '/SystemSetup/UnitOfMeasurement/Index/5')?.edit).toBe(true);
  });

  it('returns nothing for paths outside the menu', () => {
    expect(findAccess(access, '/SystemSetup/Department')).toBeUndefined();
  });
});

describe('business units', () => {
  const row = (businessUnitId: number, warehouseId: number): UserAccessScopeDto => ({
    AccountId: 1,
    BusinessUnitId: businessUnitId,
    BusinessUnitName: `Unit ${businessUnitId}`,
    WarehouseId: warehouseId,
  });

  it('keeps one entry per account and business unit', () => {
    const units = toBusinessUnits([row(3, 9), row(3, 10), row(4, 11)]);
    expect(units.map((u) => u.key)).toEqual(['1-3', '1-4']);
  });

  it('prefers the saved unit, then the default, then the first', () => {
    const units = toBusinessUnits([row(3, 9), row(4, 11)]);
    expect(pickUnit(units, '1-4', '1-3')?.key).toBe('1-4');
    expect(pickUnit(units, '9-9', '1-3')?.key).toBe('1-3');
    expect(pickUnit(units, null, null)?.key).toBe('1-3');
    expect(pickUnit([], null, null)).toBeNull();
  });
});
