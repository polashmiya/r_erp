import { describe, expect, it } from 'vitest';
import type { MenuModuleDto } from '@/shared/session';
import { toMenuNodes } from './menu';

const feature = (id: number, name: string, isView: number) => ({
  FeatureID: id,
  FeatureName: name,
  FeatureLocation: `/SystemSetup/${name}`,
  ModuleID: 1,
  SubModuleID: 1,
  IsView: isView,
  IsCreate: false,
  IsEdit: 0,
  IsDelete: 0,
  Remarks: null,
});

const module = (
  id: number,
  serial: number,
  features: ReturnType<typeof feature>[],
): MenuModuleDto => ({
  ModuleID: id,
  ModuleName: `Module ${id}`,
  ModuleIcon: 'ri-settings-3-line',
  ModuleSerial: serial,
  Location: null,
  Remarks: null,
  SubModules: [
    {
      SubModuleID: id * 10,
      SubModuleName: `Sub ${id}`,
      ModuleID: id,
      SubModuleIcon: null,
      Location: null,
      SubModuleSerial: 1,
      Remarks: null,
      Features: features,
    },
  ],
});

describe('toMenuNodes', () => {
  it('orders modules by serial and links features to their location', () => {
    const nodes = toMenuNodes([
      module(2, 2, [feature(5, 'Location', 1)]),
      module(1, 1, [feature(4, 'Department', 1)]),
    ]);
    expect(nodes.map((n) => n.label)).toEqual(['Module 1', 'Module 2']);
    expect(nodes[0]?.children?.[0]?.children?.[0]?.path).toBe('/SystemSetup/Department');
  });

  it('drops features without view rights and the groups they leave empty', () => {
    const nodes = toMenuNodes([module(1, 1, [feature(4, 'Department', 0)])]);
    expect(nodes).toEqual([]);
  });
});
