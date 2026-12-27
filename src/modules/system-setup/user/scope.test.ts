import { describe, expect, it } from 'vitest';
import {
  EMPTY_SCOPE,
  pruneScope,
  resolveScope,
  SCOPE_MODE,
  scopeProblem,
  toScopeRequest,
  toScopeValue,
  type ScopeValue,
} from './scope';
import type { AccessScopeRequest, ScopeTreeDto } from './types';

const tree: ScopeTreeDto = {
  BusinessUnits: [
    { Id: 1, Name: 'North', AccountId: 9, AccountName: 'Shop' },
    { Id: 2, Name: 'South', AccountId: 9, AccountName: 'Shop' },
  ],
  Branches: [
    { Id: 11, BusinessUnitId: 1, Name: 'North A' },
    { Id: 12, BusinessUnitId: 1, Name: 'North B' },
    { Id: 21, BusinessUnitId: 2, Name: 'South A' },
  ],
  Warehouses: [
    { Id: 111, BranchId: 11, Name: 'A main' },
    { Id: 112, BranchId: 11, Name: 'A back' },
    { Id: 121, BranchId: 12, Name: 'B main' },
    { Id: 211, BranchId: 21, Name: 'S main' },
  ],
};

const selected = (...ids: number[]) => ({ mode: SCOPE_MODE.selected, ids });
const all = { mode: SCOPE_MODE.allFuture, ids: [] };

const oneWarehouse: ScopeValue = {
  businessUnit: selected(1),
  branch: selected(11),
  warehouse: selected(111),
};

const warehouseIds = (request: AccessScopeRequest) =>
  request.AccessScopes.map((row) => row.WarehouseId);

describe('access scope', () => {
  it('limits "all" at a level to the choices above it', () => {
    const scope = resolveScope(tree, { ...oneWarehouse, branch: all, warehouse: all });
    expect(scope.branches.map((row) => row.Id)).toEqual([11, 12]);
    expect(scope.warehouses.map((row) => row.Id)).toEqual([111, 112, 121]);
  });

  it('drops choices whose parent was removed', () => {
    const value = { ...oneWarehouse, businessUnit: selected(2) };
    expect(pruneScope(tree, value)).toEqual({
      businessUnit: selected(2),
      branch: selected(),
      warehouse: selected(),
    });
    expect(pruneScope(tree, { businessUnit: selected(), branch: all, warehouse: all })).toEqual(
      EMPTY_SCOPE,
    );
  });

  it('writes one row per warehouse with its parents', () => {
    expect(toScopeRequest(tree, oneWarehouse)).toEqual({
      BusinessUnitMode: 1,
      BranchMode: 1,
      WarehouseMode: 1,
      AccessScopes: [
        {
          AccountId: 9,
          BusinessUnitId: 1,
          BranchId: 11,
          WarehouseId: 111,
          AccountName: 'Shop',
          BusinessUnitName: 'North',
          BranchName: 'North A',
          WarehouseName: 'A main',
        },
      ],
    });
  });

  it('reads back what it wrote', () => {
    const value = { businessUnit: selected(1, 2), branch: all, warehouse: selected(111, 121, 211) };
    expect(toScopeValue(tree, toScopeRequest(tree, value))).toEqual(value);
  });

  it('sends an untouched scope as it was loaded, even when a warehouse left the tree', () => {
    const saved = toScopeRequest(tree, { ...oneWarehouse, warehouse: selected(111, 112) });
    const smaller = { ...tree, Warehouses: tree.Warehouses.filter((row) => row.Id !== 112) };
    const value = toScopeValue(smaller, saved);
    expect(warehouseIds(toScopeRequest(smaller, value, saved))).toEqual([111, 112]);
    expect(warehouseIds(toScopeRequest(smaller, { ...value, warehouse: all }, saved))).toEqual([
      111,
    ]);
  });

  it('names the unit or branch that has nothing chosen under it', () => {
    expect(scopeProblem(tree, oneWarehouse, false)).toBeNull();
    expect(scopeProblem(tree, { ...oneWarehouse, businessUnit: selected(1, 2) }, false)).toEqual({
      key: 'unitWithoutBranch',
      name: 'South',
    });
    expect(scopeProblem(tree, { ...oneWarehouse, branch: selected(11, 12) }, false)).toEqual({
      key: 'branchWithoutWarehouse',
      name: 'North B',
    });
  });

  it('allows an empty scope only when it is optional', () => {
    expect(scopeProblem(tree, EMPTY_SCOPE, true)).toBeNull();
    expect(scopeProblem(tree, EMPTY_SCOPE, false)).toEqual({ key: 'chooseUnit' });
  });
});
