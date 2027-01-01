import { Badge, Button, Tooltip, type InputRef } from 'antd';
import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import type { FilterState, ListFilters } from '@/shared/hooks/useStagedFilters';
import { SearchInput } from '@/shared/ui/filters/SearchInput';
import { AppIcon } from '@/shared/ui/icons/AppIcon';

export function ListTools<F extends ListFilters>({
  state,
  search,
  searchRef,
  shortcut,
  toggle,
  canApply,
  savedViews,
}: {
  state: FilterState<F>;
  search?: { label: string; placeholder: string };
  searchRef: Ref<InputRef>;
  shortcut: string;
  toggle?: { open: boolean; marked: boolean; onClick: () => void };
  canApply: boolean;
  savedViews: ReactNode;
}) {
  const { t } = useTranslation();
  const waiting = state.pending.length > 0;
  const toggleLabel = toggle?.open ? t('filter.hide') : t('filter.show');

  return (
    <>
      {search && (
        <SearchInput
          {...search}
          ref={searchRef}
          shortcut={shortcut}
          value={state.search}
          onChange={state.setSearch}
          onEnter={() => state.apply()}
        />
      )}
      {canApply && waiting && (
        <Button type="primary" onClick={() => state.apply()}>
          {t('filter.view')}
        </Button>
      )}
      {canApply && (waiting || state.hasActiveFilters) && (
        <button type="button" className="erp-linkbtn" onClick={() => state.reset()}>
          {t('filter.clearAll')}
        </button>
      )}
      {toggle && (
        <Tooltip title={toggleLabel}>
          <Badge dot={toggle.marked}>
            <Button
              icon={<AppIcon name="filter" />}
              aria-label={toggleLabel}
              aria-expanded={toggle.open}
              onClick={toggle.onClick}
            />
          </Badge>
        </Tooltip>
      )}
      {savedViews}
    </>
  );
}
