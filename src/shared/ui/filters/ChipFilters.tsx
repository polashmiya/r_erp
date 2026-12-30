import { Button, Popover } from 'antd';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ListFilters } from '@/shared/hooks/useStagedFilters';
import { FilterChip } from './FilterChip';
import { clearFilter, isPending, isSet } from './filter-text';
import type { FilterBarProps } from './FilterBar';
import { FilterPanel } from './FilterPanel';
import { SearchInput } from './SearchInput';
import { TOGGLE_ON } from './types';
import { useFilterTexts } from './useFilterTexts';

export function ChipFilters<F extends ListFilters>({
  state,
  filters = [],
  search,
  searchRef,
  loading,
  extra,
}: FilterBarProps<F>) {
  const { t } = useTranslation();
  const { textOf, remember } = useFilterTexts(state);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const viewButton = useRef<HTMLButtonElement>(null);
  const waiting = state.pending.length > 0;

  const view = () => {
    setOpenKey(null);
    state.apply();
  };

  return (
    <section className="erp-card erp-filters" aria-label={t('filter.title')}>
      {search && (
        <SearchInput
          {...search}
          ref={searchRef}
          value={state.search}
          onChange={state.setSearch}
          onEnter={view}
        />
      )}
      {filters.map((filter) => {
        const { key, label } = filter;
        const set = isSet(filter, state);
        const chip = { label, set, waiting: isPending(filter, state) };
        if (filter.type === 'toggle')
          return (
            <FilterChip
              key={key}
              {...chip}
              toggle
              onClick={() => state.setFilter(key, (set ? null : TOGGLE_ON) as F[typeof key])}
            />
          );
        return (
          <Popover
            key={key}
            open={openKey === key}
            onOpenChange={(open) => setOpenKey(open ? key : null)}
            trigger="click"
            placement="bottomLeft"
            arrow={false}
            destroyOnHidden
            classNames={{ root: 'erp-fpopover' }}
            content={
              <div
                role="dialog"
                aria-label={label}
                onKeyDown={(event) => {
                  const typing = (event.target as HTMLElement).matches('.erp-number input');
                  if (event.key === 'Enter' && typing) view();
                  if (event.key === 'Escape') setOpenKey(null);
                }}
              >
                <FilterPanel
                  filter={filter}
                  state={state}
                  onPick={(option) => {
                    remember(filter, option);
                    if (filter.multiple) return;
                    setOpenKey(null);
                    viewButton.current?.focus();
                  }}
                />
              </div>
            }
          >
            <span>
              <FilterChip
                {...chip}
                text={textOf(filter)}
                expanded={openKey === key}
                onClear={() => clearFilter(filter, state)}
              />
            </span>
          </Popover>
        );
      })}
      <Button
        ref={viewButton}
        type={waiting ? 'primary' : 'default'}
        loading={loading}
        onClick={view}
      >
        {t('filter.view')}
      </Button>
      {(waiting || state.hasActiveFilters) && (
        <button type="button" className="erp-linkbtn" onClick={() => state.reset()}>
          {t('filter.clearAll')}
        </button>
      )}
      {extra && <span className="erp-filters__extra">{extra(() => setOpenKey(null))}</span>}
    </section>
  );
}
