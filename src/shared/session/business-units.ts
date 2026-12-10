import type { BusinessUnit, UserAccessScopeDto } from './types';

export const unitKey = (accountId: number, businessUnitId: number) =>
  `${accountId}-${businessUnitId}`;

export function toBusinessUnits(scopes: UserAccessScopeDto[]): BusinessUnit[] {
  const units = new Map<string, BusinessUnit>();
  for (const scope of scopes) {
    const key = unitKey(scope.AccountId, scope.BusinessUnitId);
    if (units.has(key)) continue;
    units.set(key, {
      key,
      accountId: scope.AccountId,
      businessUnitId: scope.BusinessUnitId,
      name: scope.BusinessUnitName,
      accountName: scope.AccountName ?? '',
      address: scope.BusinessUnitAddress ?? '',
    });
  }
  return [...units.values()];
}

export function pickUnit(
  units: BusinessUnit[],
  saved: string | null,
  fallback: string | null,
): BusinessUnit | null {
  return (
    units.find((unit) => unit.key === saved) ??
    units.find((unit) => unit.key === fallback) ??
    units[0] ??
    null
  );
}
