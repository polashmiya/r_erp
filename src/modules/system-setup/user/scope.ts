import type { AccessScopeRequest, ScopeTreeDto } from './types';

export const SCOPE_MODE = { selected: 1, allCurrent: 2, allFuture: 3 } as const;

export type ScopeMode = (typeof SCOPE_MODE)[keyof typeof SCOPE_MODE];

export const SCOPE_LEVELS = ['businessUnit', 'branch', 'warehouse'] as const;

export type ScopeLevelKey = (typeof SCOPE_LEVELS)[number];

export interface ScopeLevel {
  mode: ScopeMode;
  ids: number[];
}

export type ScopeValue = Record<ScopeLevelKey, ScopeLevel>;

export interface ScopeProblem {
  key: 'chooseUnit' | 'unitWithoutBranch' | 'branchWithoutWarehouse' | 'chooseWarehouse';
  name?: string;
}

type Row = { Id: number };

const NOTHING: ScopeLevel = { mode: SCOPE_MODE.selected, ids: [] };

export const EMPTY_SCOPE: ScopeValue = {
  businessUnit: NOTHING,
  branch: NOTHING,
  warehouse: NOTHING,
};

const has = (rows: Row[], id: number) => rows.some((row) => row.Id === id);

const pick = <T extends Row>(rows: T[], { mode, ids }: ScopeLevel) =>
  mode === SCOPE_MODE.selected ? rows.filter((row) => ids.includes(row.Id)) : rows;

export function resolveScope(tree: ScopeTreeDto, value: ScopeValue) {
  const businessUnits = pick(tree.BusinessUnits, value.businessUnit);
  const branchChoices = tree.Branches.filter((row) => has(businessUnits, row.BusinessUnitId));
  const branches = pick(branchChoices, value.branch);
  const warehouseChoices = tree.Warehouses.filter((row) => has(branches, row.BranchId));
  const warehouses = pick(warehouseChoices, value.warehouse);
  return { businessUnits, branchChoices, branches, warehouseChoices, warehouses };
}

const keepKnown = (rows: Row[], { mode, ids }: ScopeLevel): ScopeLevel =>
  rows.length ? { mode, ids: ids.filter((id) => has(rows, id)) } : NOTHING;

export function pruneScope(tree: ScopeTreeDto, value: ScopeValue): ScopeValue {
  const businessUnit = keepKnown(tree.BusinessUnits, value.businessUnit);
  const units = { ...value, businessUnit };
  const branch = keepKnown(resolveScope(tree, units).branchChoices, value.branch);
  const branches = { ...units, branch };
  const warehouse = keepKnown(resolveScope(tree, branches).warehouseChoices, value.warehouse);
  return { businessUnit, branch, warehouse };
}

export function toScopeValue(tree: ScopeTreeDto, saved: AccessScopeRequest): ScopeValue {
  const level = (mode: ScopeMode, ids: number[]): ScopeLevel => ({
    mode,
    ids: mode === SCOPE_MODE.selected ? [...new Set(ids)] : [],
  });
  return pruneScope(tree, {
    businessUnit: level(
      saved.BusinessUnitMode,
      saved.AccessScopes.map((row) => row.BusinessUnitId),
    ),
    branch: level(
      saved.BranchMode,
      saved.AccessScopes.map((row) => row.BranchId),
    ),
    warehouse: level(
      saved.WarehouseMode,
      saved.AccessScopes.map((row) => row.WarehouseId),
    ),
  });
}

export function toScopeRequest(
  tree: ScopeTreeDto,
  value: ScopeValue,
  saved?: AccessScopeRequest,
): AccessScopeRequest {
  if (saved && JSON.stringify(value) === JSON.stringify(toScopeValue(tree, saved))) {
    const { BusinessUnitMode, BranchMode, WarehouseMode, AccessScopes } = saved;
    return { BusinessUnitMode, BranchMode, WarehouseMode, AccessScopes };
  }
  const { businessUnits, branches, warehouses } = resolveScope(tree, value);
  return {
    BusinessUnitMode: value.businessUnit.mode,
    BranchMode: value.branch.mode,
    WarehouseMode: value.warehouse.mode,
    AccessScopes: businessUnits.flatMap((unit) =>
      branches
        .filter((branch) => branch.BusinessUnitId === unit.Id)
        .flatMap((branch) =>
          warehouses
            .filter((warehouse) => warehouse.BranchId === branch.Id)
            .map((warehouse) => ({
              AccountId: unit.AccountId,
              BusinessUnitId: unit.Id,
              BranchId: branch.Id,
              WarehouseId: warehouse.Id,
              AccountName: unit.AccountName,
              BusinessUnitName: unit.Name,
              BranchName: branch.Name,
              WarehouseName: warehouse.Name,
            })),
        ),
    ),
  };
}

export function scopeProblem(
  tree: ScopeTreeDto,
  value: ScopeValue,
  optional: boolean,
): ScopeProblem | null {
  const scope = resolveScope(tree, value);
  if (!scope.businessUnits.length) return optional ? null : { key: 'chooseUnit' };

  const unit = scope.businessUnits.find(
    ({ Id }) =>
      scope.branchChoices.some((row) => row.BusinessUnitId === Id) &&
      !scope.branches.some((row) => row.BusinessUnitId === Id),
  );
  if (unit) return { key: 'unitWithoutBranch', name: unit.Name };

  const branch = scope.branches.find(
    ({ Id }) =>
      scope.warehouseChoices.some((row) => row.BranchId === Id) &&
      !scope.warehouses.some((row) => row.BranchId === Id),
  );
  if (branch) return { key: 'branchWithoutWarehouse', name: branch.Name };

  return scope.warehouses.length ? null : { key: 'chooseWarehouse' };
}
