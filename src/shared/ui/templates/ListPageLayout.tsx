import { Grid, Segmented, type InputRef, type TableColumnsType } from 'antd';
import { useRef, useState, type Key, type MouseEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import type { ActionItem } from '@/shared/ui/actions/types';
import { useRunAction } from '@/shared/ui/actions/useRunAction';
import { useHotkey } from '@/shared/hooks/useHotkey';
import { useIsPhone } from '@/shared/hooks/useIsPhone';
import { formatNumber } from '@/shared/utils/format';
import { FilterBar } from '@/shared/ui/filters/FilterBar';
import type { FilterDef } from '@/shared/ui/filters/types';
import { usePendingText } from '@/shared/ui/filters/useFilterTexts';
import { DataTable, type DataTableEmpty } from '@/shared/ui/table/DataTable';
import { cellOf } from '@/shared/ui/table/cell-value';
import { inControl } from '@/shared/ui/table/in-control';
import { RowActions } from '@/shared/ui/table/RowActions';
import { rowActionsWidth, type RowAction } from '@/shared/ui/table/row-actions';
import { SortSheet } from '@/shared/ui/table/SortSheet';
import { SERIAL_COLUMN_KEY, SERIAL_COLUMN_WIDTH } from '@/shared/ui/table/constants';
import type { ListSort, ListState } from '@/shared/hooks/useListState';
import type { ListFilters } from '@/shared/hooks/useStagedFilters';
import { CompactActions, PageContainer } from '@/shared/ui/page/PageContainer';
import { DRAFT_VIEW, type ListDrafts } from './drafts';
import { DraftTable } from './DraftTable';
import { RowPreview } from './RowPreview';
import { ListTools } from './ListTools';
import { SavedViews } from './SavedViews';

export type ListFilterDef<F> = FilterDef<F>;

export interface ListViewDef<V extends string> {
  key: V;
  label: string;
  count?: number;
}

export interface ListPageLayoutProps<
  T extends object,
  F extends ListFilters,
  V extends string,
  S extends string = string,
> {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ActionItem[];
  summary?: ReactNode;
  state: ListState<F, V, S>;
  search?: { placeholder: string; label: string };
  filters?: ListFilterDef<F>[];
  views?: ListViewDef<V>[];
  columns: TableColumnsType<T>;
  rowActions?: (row: T) => RowAction[];
  rows?: T[];
  rowKey: Extract<keyof T, string> | ((row: T) => Key);
  total?: number;
  loading?: boolean;
  selectable?: boolean;
  bulkActions?: (keys: Key[]) => ActionItem[];
  empty?: DataTableEmpty;
  onRowClick?: (row: T) => void;
  rowHref?: (row: T) => string | null | undefined;
  onRowHover?: (row: T) => void;
  preview?: boolean;
  previewContent?: (row: T) => ReactNode;
  drafts?: ListDrafts;
  extra?: ReactNode;
  mobileCards?: boolean;
  pageSizeOptions?: number[];
  defaultHidden?: string[];
  totals?: Record<string, ReactNode>;
  totalsLabel?: string;
}

const SEARCH_KEY = '/';
const MIDDLE_BUTTON = 1;
const DEFAULT_HIDDEN = [SERIAL_COLUMN_KEY];

function viewLabel({ label, count }: { label: string; count?: number }) {
  return (
    <>
      {label}
      {count !== undefined && <span className="erp-quickview__count">{formatNumber(count)}</span>}
    </>
  );
}

export function ListPageLayout<
  T extends object,
  F extends ListFilters,
  V extends string,
  S extends string = string,
>({
  title,
  subtitle,
  actions,
  summary,
  state,
  search,
  filters = [],
  views,
  columns,
  rowActions,
  rows,
  rowKey,
  total = 0,
  loading,
  selectable = false,
  bulkActions,
  empty,
  onRowClick,
  rowHref,
  onRowHover,
  preview = !!rowHref,
  previewContent,
  drafts,
  extra,
  mobileCards = true,
  pageSizeOptions,
  defaultHidden = DEFAULT_HIDDEN,
  totals,
  totalsLabel,
}: ListPageLayoutProps<T, F, V, S>) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [previewKey, setPreviewKey] = useState<Key | null>(null);
  const searchRef = useRef<InputRef>(null);
  const runAction = useRunAction();
  const navigate = useNavigate();
  const phone = useIsPhone();
  const canPreview = Grid.useBreakpoint().lg !== false && preview;
  const pendingText = usePendingText(state, filters);
  const newAction = actions?.find((a) => a.key === 'new' && !a.hidden && !a.disabled);

  const keyOf = (row: T) => (typeof rowKey === 'function' ? rowKey(row) : (row[rowKey] as Key));
  const previewed =
    canPreview && previewKey !== null ? rows?.find((row) => keyOf(row) === previewKey) : undefined;

  const openRow = (row: T, event: MouseEvent) => {
    const href = rowHref?.(row);
    if (!href) return onRowClick?.(row);
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button === MIDDLE_BUTTON) {
      if (!inControl(event)) window.open(href, '_blank', 'noopener');
      return;
    }
    if (canPreview) setPreviewKey(keyOf(row));
    else void navigate(href);
  };

  useHotkey(SEARCH_KEY, () => searchRef.current?.focus(), { enabled: !!search });
  useHotkey('n', () => newAction && void runAction(newAction), { enabled: !!newAction });

  const serialColumn: TableColumnsType<T>[number] = {
    key: SERIAL_COLUMN_KEY,
    title: t('table.sl'),
    isCopy: false,
    width: SERIAL_COLUMN_WIDTH,
    align: 'center',
    render: (_value, _row, index) => (state.page - 1) * Math.max(state.pageSize, 0) + index + 1,
  };
  const actionColumns: TableColumnsType<T> = rowActions
    ? [
        {
          key: 'actions',
          title: t('table.actions'),
          isCopy: false,
          align: 'end',
          fixed: 'right',
          width: rows?.length
            ? Math.max(...rows.map((row) => rowActionsWidth(rowActions(row))))
            : rowActionsWidth(),
          render: (_value, row, index) => (
            <RowActions
              actions={rowActions(row)}
              title={columns[0] && cellOf(columns[0], row, index)}
            />
          ),
        },
      ]
    : [];
  const filteredEmpty: DataTableEmpty = {
    title: t('common.noMatchTitle'),
    description: t('common.noMatchText'),
    actions: [{ key: 'reset', label: t('filter.clearAll'), onClick: () => state.reset() }],
  };

  const allViews =
    drafts && views
      ? [...views, { key: DRAFT_VIEW as V, label: t('common.drafts'), count: drafts.rows?.length }]
      : views;
  const changeSort = (sort?: ListSort) => state.setSort(sort as ListSort<S> | undefined);
  const showDrafts = !!drafts && state.view === DRAFT_VIEW;
  const hasFilterBar = !showDrafts && (!!search || filters.length > 0);
  const tabsAbove = phone && hasFilterBar;
  const showTabs = phone ? !tabsAbove : filtersOpen;
  const hasViews = !!allViews && state.view !== undefined;
  const hasChips = !showDrafts && filters.length > 0;
  const isFiltered = state.hasActiveFilters || (hasViews && state.view !== allViews[0]?.key);
  const viewTabs = hasViews && (
    <Segmented<V>
      className="erp-results__views"
      aria-label={t('common.listView')}
      options={allViews.map((view) => ({ value: view.key, label: viewLabel(view) }))}
      value={state.view}
      onChange={state.setView}
    />
  );
  const resultBar = (showTabs || pendingText) && (
    <div className={`erp-results${pendingText ? ' is-pending' : ''}`}>
      {showTabs && viewTabs}
      <span role="status" className="erp-results__text">
        {pendingText ??
          (!viewTabs &&
            !loading &&
            t('table.records', { count: total, shown: formatNumber(total) }))}
      </span>
    </div>
  );

  const savedViews = (close?: () => void) => (
    <SavedViews
      settingsKey={pathname}
      defaultHidden={defaultHidden}
      onOpen={(query) => {
        close?.();
        state.load(query);
      }}
    />
  );
  const headerTools = !phone && (
    <ListTools
      state={state}
      search={showDrafts ? undefined : search}
      searchRef={searchRef}
      shortcut={SEARCH_KEY}
      toggle={
        hasViews || hasChips
          ? {
              open: filtersOpen,
              marked: !filtersOpen && isFiltered,
              onClick: () => setFiltersOpen((open) => !open),
            }
          : undefined
      }
      canApply={hasFilterBar && !(filtersOpen && hasChips)}
      savedViews={hasFilterBar && savedViews()}
    />
  );

  return (
    <PageContainer
      fill
      title={title}
      subTitle={subtitle}
      actions={tabsAbove ? undefined : actions}
      extra={
        <>
          {extra}
          {headerTools}
        </>
      }
    >
      {summary}
      {!phone && hasChips && (
        <div hidden={!filtersOpen}>
          <FilterBar state={state} filters={filters} />
        </div>
      )}
      {tabsAbove && (
        <FilterBar
          state={state}
          filters={filters}
          search={search}
          searchRef={searchRef}
          tabs={viewTabs}
          sort={<SortSheet<T> columns={columns} sort={state.sort} onSortChange={changeSort} />}
          actions={actions && <CompactActions title={title} actions={actions} />}
          extra={savedViews}
        />
      )}
      {showDrafts ? (
        <DraftTable drafts={drafts} header={resultBar} settingsKey={`${pathname}:${DRAFT_VIEW}`} />
      ) : (
        <div className={`erp-list${pendingText ? ' is-pending' : ''}`}>
          <DataTable<T>
            fill
            mobileCards={mobileCards}
            header={resultBar}
            settingsKey={pathname}
            defaultHidden={defaultHidden}
            totals={totals}
            totalsLabel={totalsLabel}
            rowKey={rowKey}
            columns={[serialColumn, ...columns, ...actionColumns]}
            dataSource={rows}
            loading={loading}
            sort={state.sort}
            onSortChange={changeSort}
            selection={
              selectable ? { selectedKeys: state.selected, onChange: state.setSelected } : undefined
            }
            bulkActions={bulkActions}
            empty={state.hasActiveFilters ? filteredEmpty : empty}
            onRow={(row) => ({
              onClick: (event) => openRow(row, event),
              onDoubleClick: () => {
                const href = canPreview && rowHref?.(row);
                if (href) void navigate(href);
              },
              onAuxClick: (event) => event.button === MIDDLE_BUTTON && openRow(row, event),
              onMouseEnter: onRowHover && (() => onRowHover(row)),
              className: [
                (onRowClick || rowHref?.(row)) && 'is-clickable',
                row === previewed && 'is-current',
              ]
                .filter(Boolean)
                .join(' '),
            })}
            pagination={{
              page: state.page,
              pageSize: state.pageSize,
              total,
              onChange: state.changePage,
              pageSizeOptions,
            }}
          />
          {previewed && (
            <RowPreview<T>
              row={previewed}
              columns={columns}
              actions={rowActions?.(previewed)}
              onOpen={() => void navigate(rowHref?.(previewed) ?? pathname)}
              onClose={() => setPreviewKey(null)}
            >
              {previewContent?.(previewed)}
            </RowPreview>
          )}
        </div>
      )}
    </PageContainer>
  );
}
