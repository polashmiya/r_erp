import { useTranslation } from 'react-i18next';
import { AppMultiSelect, AppSelect, FieldGrid } from '@/shared/ui';
import { formatNumber } from '@/shared/utils';
import {
  EMPTY_SCOPE,
  pruneScope,
  resolveScope,
  SCOPE_LEVELS,
  SCOPE_MODE,
  type ScopeLevel,
  type ScopeLevelKey,
  type ScopeValue,
} from '../scope';
import type { ScopeTreeDto } from '../types';
import '../user.css';

export interface AccessScopePickerProps {
  tree: ScopeTreeDto;
  id?: string;
  value?: ScopeValue;
  onChange?: (value: ScopeValue) => void;
}

interface Named {
  Id: number;
  Name: string;
}

const toOption = ({ Id, Name }: Named) => ({ value: Id, label: Name });

const grouped = <T extends Named>(parents: Named[], rows: T[], parentOf: (row: T) => number) =>
  parents.map((parent) => ({
    value: `parent-${parent.Id}`,
    label: parent.Name,
    options: rows.filter((row) => parentOf(row) === parent.Id).map(toOption),
  }));

export function AccessScopePicker({
  tree,
  id,
  value = EMPTY_SCOPE,
  onChange,
}: AccessScopePickerProps) {
  const { t } = useTranslation();
  const scope = resolveScope(tree, value);

  const levels = {
    businessUnit: {
      options: tree.BusinessUnits.map(toOption),
      ready: tree.BusinessUnits.length > 0,
      count: scope.businessUnits.length,
    },
    branch: {
      options: grouped(scope.businessUnits, scope.branchChoices, (row) => row.BusinessUnitId),
      ready: scope.branchChoices.length > 0,
      count: scope.branches.length,
    },
    warehouse: {
      options: grouped(scope.branches, scope.warehouseChoices, (row) => row.BranchId),
      ready: scope.warehouseChoices.length > 0,
      count: scope.warehouses.length,
    },
  };

  const modes = [
    { value: SCOPE_MODE.selected, label: t('user.modeSelected') },
    { value: SCOPE_MODE.allCurrent, label: t('user.modeAllCurrent') },
    { value: SCOPE_MODE.allFuture, label: t('user.modeAllFuture') },
  ];

  const change = (key: ScopeLevelKey, level: ScopeLevel) =>
    onChange?.(pruneScope(tree, { ...value, [key]: level }));

  return (
    <div className="user-scope" id={id} tabIndex={-1}>
      <FieldGrid columns={3}>
        {SCOPE_LEVELS.map((key) => {
          const { mode, ids } = value[key];
          const { options, ready, count } = levels[key];
          const label = t(`user.level.${key}`);
          return (
            <div key={key} className="user-scope__level">
              <span>{label}</span>
              <AppSelect
                aria-label={t('user.modeOf', { level: label })}
                value={mode}
                options={modes}
                disabled={!ready}
                onChange={(next) => change(key, { mode: next, ids: [] })}
              />
              {mode === SCOPE_MODE.selected ? (
                <AppMultiSelect<number>
                  allowClear
                  aria-label={label}
                  value={ids}
                  options={options}
                  optionFilterProp="label"
                  disabled={!ready}
                  placeholder={ready ? t('user.chooseSome') : t(`user.waiting.${key}`)}
                  notFoundContent={t('field.noMatches')}
                  onChange={(next) => change(key, { mode, ids: next })}
                />
              ) : (
                <p className="user-scope__hint">
                  {t(mode === SCOPE_MODE.allFuture ? 'user.allFutureHint' : 'user.allCurrentHint', {
                    count,
                  })}
                </p>
              )}
            </div>
          );
        })}
      </FieldGrid>
      <p className="user-scope__hint" role="status">
        {scope.warehouses.length
          ? t('user.scopeResult', {
              units: formatNumber(levels.businessUnit.count),
              branches: formatNumber(levels.branch.count),
              warehouses: formatNumber(levels.warehouse.count),
            })
          : t('user.scopeEmpty')}
      </p>
    </div>
  );
}
