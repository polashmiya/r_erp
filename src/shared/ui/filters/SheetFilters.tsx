import { Button, Switch } from 'antd';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SEARCH_FILTER, type ListFilters } from '@/shared/hooks/useStagedFilters';
import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { BottomSheet } from '@/shared/ui/overlays/BottomSheet';
import { clearFilter, isSet } from './filter-text';
import type { FilterBarProps } from './FilterBar';
import { DatePresets, FilterInput, FilterPanel } from './FilterPanel';
import { SearchInput } from './SearchInput';
import { TOGGLE_ON, type FilterPartProps } from './types';
import { useFilterTexts } from './useFilterTexts';

function SheetField<F extends ListFilters>({
  filter,
  state,
  text,
  onOpen,
}: FilterPartProps<F> & { text: ReactNode; onOpen: () => void }) {
  const { t } = useTranslation();
  const { key, toKey, label, type = 'options' } = filter;
  const set = isSet(filter, state);

  if (type === 'options')
    return (
      <button type="button" className="erp-fpanel__field" aria-haspopup="dialog" onClick={onOpen}>
        <span>{label}</span>
        <span className={`erp-fsheet__box${set ? ' is-set' : ''}`}>
          <span>{text ?? t('filter.all')}</span>
          <AppIcon name="down" />
        </span>
      </button>
    );
  if (type === 'toggle')
    return (
      <label className="erp-fpanel__field">
        <span>{label}</span>
        <Switch
          checked={set}
          onChange={(on) => state.setFilter(key, (on ? TOGGLE_ON : null) as F[typeof key])}
        />
      </label>
    );
  if (!toKey) return <FilterInput filter={filter} state={state} touch />;
  return (
    <div className="erp-fsheet__range">
      <FilterInput filter={filter} state={state} touch label={t('filter.labelFrom', { label })} />
      <FilterInput
        filter={filter}
        state={state}
        touch
        name={toKey}
        label={t('filter.labelTo', { label })}
      />
      {type === 'dateRange' && <DatePresets filter={filter} state={state} touch />}
    </div>
  );
}

export function SheetFilters<F extends ListFilters>({
  state,
  filters = [],
  search,
  searchRef,
  tabs,
  sort,
  extra,
}: FilterBarProps<F>) {
  const { t } = useTranslation();
  const { textOf, remember } = useFilterTexts(state);
  const [open, setOpen] = useState(false);
  const [listKey, setListKey] = useState<string>();
  const listed = filters.find((filter) => filter.key === listKey);
  const chips = filters.filter((filter) =>
    filter.type === 'toggle' ? isSet(filter, state) : textOf(filter),
  );

  const hide = () => {
    setOpen(false);
    setListKey(undefined);
  };
  const view = () => {
    hide();
    state.apply();
  };

  const clearListed = listed && isSet(listed, state) && (
    <Button type="link" onClick={() => clearFilter(listed, state)}>
      {t('filter.clearOne')}
    </Button>
  );
  const clearAll = (state.hasActiveFilters || state.pending.length > 0) && (
    <Button
      type="link"
      onClick={() => {
        hide();
        state.reset();
      }}
    >
      {t('filter.clearAll')}
    </Button>
  );

  return (
    <section className="erp-filters is-phone" aria-label={t('filter.title')}>
      {(search || sort) && (
        <div className="erp-filters__search">
          {search && (
            <SearchInput
              {...search}
              ref={searchRef}
              value={state.search}
              onChange={state.setSearch}
              onEnter={view}
            />
          )}
          {state.pending.includes(SEARCH_FILTER) && (
            <Button type="primary" onClick={view}>
              {t('filter.view')}
            </Button>
          )}
          {sort}
        </div>
      )}
      {tabs}
      {filters.length > 0 && (
        <button
          type="button"
          className="erp-fline"
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <AppIcon name="filter" />
          <span className={chips.length ? 'sr-only' : 'erp-fline__empty'}>{t('filter.title')}</span>
          <span className="erp-fline__chips">
            {chips.map((filter) => (
              <span key={filter.key} className="erp-fline__chip">
                {filter.label}
                {filter.type !== 'toggle' && <b>{textOf(filter)}</b>}
              </span>
            ))}
          </span>
          <AppIcon name="down" />
        </button>
      )}
      <BottomSheet
        open={open}
        onClose={() => {
          hide();
          state.discard();
        }}
        title={listed?.label ?? t('filter.title')}
        lead={
          listed && (
            <Button
              type="text"
              icon={<AppIcon name="arrow-left" />}
              aria-label={t('filter.backToAll')}
              onClick={() => setListKey(undefined)}
            />
          )
        }
        extra={
          listed ? (
            clearListed
          ) : (
            <>
              {clearAll}
              {extra?.(hide)}
            </>
          )
        }
        actions={[{ key: 'view', label: t('filter.view'), variant: 'primary', onClick: view }]}
      >
        {listed ? (
          <FilterPanel
            key={listed.key}
            filter={listed}
            state={state}
            onPick={(option) => {
              remember(listed, option);
              if (!listed.multiple) setListKey(undefined);
            }}
          />
        ) : (
          <div className="erp-fsheet">
            {filters.map((filter) => (
              <SheetField
                key={filter.key}
                filter={filter}
                state={state}
                text={textOf(filter)}
                onOpen={() => setListKey(filter.key)}
              />
            ))}
          </div>
        )}
      </BottomSheet>
    </section>
  );
}
