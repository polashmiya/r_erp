import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { MenuModuleDto } from '@/shared/session';
import { AppIcon, EmptyState, SearchInput } from '@/shared/ui';
import { formatNumber } from '@/shared/utils';
import { checkState, filterModules, grantKeys, moduleFeatures, setGrants } from '../permissions';
import { PermissionRow } from './PermissionRow';
import '../user-role.css';

export interface PermissionMatrixProps {
  modules: MenuModuleDto[];
  value?: string[];
  onChange?: (grants: string[]) => void;
}

export function PermissionMatrix({ modules, value = [], onChange }: PermissionMatrixProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<number[]>([]);
  const grants = useMemo(() => new Set(value), [value]);
  const shown = useMemo(() => filterModules(modules, search), [modules, search]);
  const searching = !!search.trim();
  const allOpen = modules.every((module) => open.includes(module.ModuleID));

  const row = {
    grants,
    onToggle: (keys: string[], on: boolean) => onChange?.(setGrants(value, keys, on)),
  };

  const toggleOpen = (id: number) =>
    setOpen((current) =>
      current.includes(id) ? current.filter((other) => other !== id) : [...current, id],
    );

  const countText = (list: MenuModuleDto[]) => {
    const features = list.flatMap(moduleFeatures);
    const on = features.filter((feature) => checkState(grants, grantKeys([feature])) !== 'none');
    return t('userRole.screenCount', {
      on: formatNumber(on.length),
      total: formatNumber(features.length),
    });
  };

  return (
    <div className="role-matrix">
      <div className="role-matrix__tools">
        <SearchInput
          label={t('userRole.searchScreens')}
          placeholder={t('userRole.searchScreens')}
          value={search}
          onChange={setSearch}
        />
        <span className="role-matrix__count">{countText(modules)}</span>
        <button
          type="button"
          className="erp-linkbtn"
          disabled={searching}
          onClick={() => setOpen(allOpen ? [] : modules.map((module) => module.ModuleID))}
        >
          {allOpen ? t('userRole.collapseAll') : t('userRole.expandAll')}
        </button>
      </div>

      {shown.length === 0 ? (
        <EmptyState title={t('field.noMatches')} />
      ) : (
        <PermissionRow
          {...row}
          level="total"
          name={searching ? t('userRole.foundScreens') : t('userRole.allScreens')}
          features={shown.flatMap(moduleFeatures)}
        />
      )}

      {shown.map((module) => {
        const expanded = searching || open.includes(module.ModuleID);
        return (
          <section key={module.ModuleID} className="role-matrix__module">
            <PermissionRow
              {...row}
              level="module"
              name={module.ModuleName}
              features={moduleFeatures(module)}
              title={
                <button
                  type="button"
                  className="role-matrix__toggle"
                  aria-expanded={expanded}
                  disabled={searching}
                  onClick={() => toggleOpen(module.ModuleID)}
                >
                  <AppIcon name={expanded ? 'down' : 'right'} />
                  <span>{module.ModuleName}</span>
                  <span className="role-matrix__count">{countText([module])}</span>
                </button>
              }
            />
            {expanded &&
              module.SubModules.map((subModule) => (
                <div key={subModule.SubModuleID}>
                  <PermissionRow
                    {...row}
                    level="group"
                    name={subModule.SubModuleName}
                    features={subModule.Features}
                  />
                  {subModule.Features.map((feature) => (
                    <PermissionRow
                      {...row}
                      key={feature.FeatureID}
                      level="screen"
                      name={feature.FeatureName}
                      features={[feature]}
                    />
                  ))}
                </div>
              ))}
          </section>
        );
      })}
    </div>
  );
}
