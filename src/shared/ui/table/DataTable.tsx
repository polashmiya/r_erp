import { Grid, Pagination, Skeleton, Table, type TableProps } from 'antd';
import type { ColumnType } from 'antd/es/table';
import { Fragment, useState, type HTMLAttributes, type Key, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ListSort } from '@/shared/hooks/useListState';
import { formatNumber, pageRange } from '@/shared/utils/format';
import { ActionGroup } from '@/shared/ui/actions/ActionGroup';
import type { ActionItem } from '@/shared/ui/actions/types';
import { EmptyState } from '@/shared/ui/feedback/EmptyState';
import { AppSelect } from '@/shared/ui/fields/AppSelect';
import { PhoneForm } from '@/shared/ui/fields/PhoneForm';
import { ColumnPicker } from './ColumnPicker';
import { CopyCell } from './CopyCell';
import {
  PAGE_SIZE_ALL,
  PAGE_SIZE_OPTIONS,
  PICKER_COLUMN_KEY,
  ROW_ACTION_PADDING,
  ROW_ACTION_SIZE,
  SERIAL_COLUMN_KEY,
} from './constants';
import { ResizableHeaderCell } from './ResizableHeaderCell';
import { CardList } from './CardList';
import { arrange, useTableSettings } from './table-settings';

declare module 'antd/es/table/interface' {
  interface ColumnType {
    isCopy?: boolean;
    isAmount?: boolean;
    isTitle?: boolean;
  }
}

export interface DataTablePagination {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number, pageSize: number) => void;
  pageSizeOptions?: number[];
}

export interface DataTableEmpty {
  title: ReactNode;
  description?: ReactNode;
  actions?: ActionItem[];
}

export interface DataTableProps<T> extends Omit<
  TableProps<T>,
  'pagination' | 'title' | 'footer' | 'rowSelection' | 'size' | 'loading'
> {
  header?: ReactNode;
  loading?: boolean;
  selection?: { selectedKeys: Key[]; onChange: (keys: Key[]) => void };
  bulkActions?: (selectedKeys: Key[]) => ActionItem[];
  sort?: ListSort;
  onSortChange?: (sort: ListSort | undefined) => void;
  pagination?: DataTablePagination;
  empty?: DataTableEmpty;
  fill?: boolean;
  settingsKey: string;
  defaultHidden?: string[];
  lockedColumns?: string[];
  mobileCards?: boolean;
  totals?: Record<string, ReactNode>;
  totalsLabel?: string;
  headingOf?: (row: T) => ReactNode;
}

const columnKey = <T,>(column: ColumnType<T>, index: number) =>
  String(column.key ?? column.dataIndex ?? index);

const movable = <T,>(column: ColumnType<T>) => !column.fixed && typeof column.title === 'string';

const sizable = <T,>(column: ColumnType<T>) =>
  column.fixed !== 'right' && typeof column.title === 'string';

const copyable = <T,>(column: ColumnType<T>): ColumnType<T> =>
  column.isCopy === false
    ? column
    : {
        ...column,
        render: (value, row, index) => (
          <CopyCell end={column.align === 'end' || column.align === 'right'}>
            {(column.render ? column.render(value, row, index) : value) as ReactNode}
          </CopyCell>
        ),
      };

const headed =
  <T,>(headingOf: NonNullable<DataTableProps<T>['headingOf']>, span: number) =>
  (column: ColumnType<T>, index: number): ColumnType<T> => ({
    ...column,
    onCell: (row, rowIndex) =>
      headingOf(row) === undefined
        ? (column.onCell?.(row, rowIndex) ?? {})
        : { colSpan: index ? 0 : span },
    render:
      column.render &&
      ((value, row, rowIndex) =>
        headingOf(row) ?? (column.render!(value, row, rowIndex) as ReactNode)),
  });

export function DataTable<T extends object>({
  header,
  selection,
  bulkActions,
  sort,
  onSortChange,
  pagination,
  empty,
  fill = false,
  loading = false,
  settingsKey,
  defaultHidden,
  lockedColumns = [],
  mobileCards = false,
  totals,
  totalsLabel,
  headingOf,
  columns = [],
  locale,
  ...tableProps
}: DataTableProps<T>) {
  const { t } = useTranslation();
  const screens = Grid.useBreakpoint();
  const cards = mobileCards && screens.md === false;
  const { settings, customized, update, reset } = useTableSettings(settingsKey, defaultHidden);
  const [resizing, setResizing] = useState<{ key: string; width: number }>();
  const selected = selection?.selectedKeys ?? [];

  const customizable = (column: ColumnType<T>) =>
    movable(column) && !lockedColumns.includes(String(column.key));

  const arranged = arrange(
    (columns as ColumnType<T>[]).map((c, i) => ({ ...c, key: columnKey(c, i) })),
    customizable,
    settings.order,
  );
  const hideable = arranged
    .filter(customizable)
    .map((c) => ({ key: c.key, title: c.title as string }));

  const widths = resizing
    ? { ...settings.widths, [resizing.key]: resizing.width }
    : settings.widths;

  const resizable = (c: ColumnType<T> & { key: string }): ColumnType<T> => ({
    ...c,
    width: widths[c.key] ?? c.width,
    onHeaderCell: (column) =>
      ({
        ...c.onHeaderCell?.(column),
        onResize: (width: number) => setResizing({ key: c.key, width }),
        onResizeEnd: (width: number) => {
          setResizing(undefined);
          update({ widths: { ...settings.widths, [c.key]: width } });
        },
      }) as HTMLAttributes<HTMLElement>,
  });

  const visibleColumns = arranged
    .filter((c) => !settings.hidden.includes(c.key))
    .map((c) =>
      c.sorter
        ? {
            ...c,
            sortOrder:
              sort?.field === c.key
                ? sort.order === 'asc'
                  ? ('ascend' as const)
                  : ('descend' as const)
                : null,
          }
        : c,
    )
    .map((c) => (sizable(c) ? resizable(c) : c))
    .map((c) => (c.fixed === 'right' && screens.md === false ? { ...c, fixed: undefined } : c));

  const onChange: TableProps<T>['onChange'] = (pag, filters, sorter, extra) => {
    if (extra.action === 'sort' && onSortChange) {
      const s = Array.isArray(sorter) ? sorter[0] : sorter;
      onSortChange(
        s?.order && s.columnKey
          ? { field: String(s.columnKey), order: s.order === 'ascend' ? 'asc' : 'desc' }
          : undefined,
      );
    }
    tableProps.onChange?.(pag, filters, sorter, extra);
  };

  const pageSize =
    pagination?.pageSize === PAGE_SIZE_ALL ? Math.max(pagination.total, 1) : pagination?.pageSize;
  const range =
    pagination && pageSize ? pageRange(pagination.page, pageSize, pagination.total) : null;

  const picker = hideable.length > 0 && (
    <span className="erp-table__picker" onClick={(e) => e.stopPropagation()}>
      <ColumnPicker
        columns={hideable}
        hidden={settings.hidden}
        customized={customized}
        onChange={update}
        onReset={reset}
      />
    </span>
  );
  const pinnedLast = (columns as ColumnType<T>[]).at(-1)?.fixed === 'right';
  const hasActions = pinnedLast && !visibleColumns.at(-1)?.isAmount;
  const tableColumns: ColumnType<T>[] = !picker
    ? visibleColumns
    : pinnedLast
      ? visibleColumns.map((c, i, all) =>
          i === all.length - 1 && typeof c.title !== 'function'
            ? {
                ...c,
                title: (
                  <span className="erp-table__lasthead">
                    {c.title}
                    {picker}
                  </span>
                ),
                width: typeof c.width === 'number' ? c.width + ROW_ACTION_SIZE : c.width,
              }
            : c,
        )
      : [
          ...visibleColumns,
          {
            key: PICKER_COLUMN_KEY,
            title: picker,
            isCopy: false,
            align: 'end',
            width: ROW_ACTION_SIZE + ROW_ACTION_PADDING,
            fixed: screens.md === false ? undefined : 'right',
          },
        ];

  const copyColumns = tableColumns.map(copyable);

  const firstLoad = loading && !tableProps.dataSource?.length;
  const refreshing = loading && !firstLoad;
  const emptyText = firstLoad ? (
    <Skeleton active title={false} paragraph={{ rows: 6 }} className="erp-table__skeleton" />
  ) : empty ? (
    <EmptyState
      title={empty.title}
      description={empty.description}
      actions={empty.actions?.length ? <ActionGroup actions={empty.actions} /> : undefined}
    />
  ) : (
    locale?.emptyText
  );
  const hasTotals = !!totals && !!tableProps.dataSource?.length;
  const totalLabelKey = visibleColumns.find(
    ({ key }) => key !== SERIAL_COLUMN_KEY && totals?.[String(key)] === undefined,
  )?.key;
  const totalsRow = () => (
    <Table.Summary.Row>
      {tableColumns.map((column, index) => (
        <Table.Summary.Cell key={String(column.key)} index={index} align={column.align}>
          {column.key === totalLabelKey
            ? (totalsLabel ?? t('table.total'))
            : totals?.[String(column.key)]}
        </Table.Summary.Cell>
      ))}
    </Table.Summary.Row>
  );
  const { rowKey } = tableProps;
  const keyOf = (row: T, index: number): Key =>
    typeof rowKey === 'function'
      ? rowKey(row, index)
      : rowKey
        ? ((row as Record<PropertyKey, Key>)[rowKey] ?? index)
        : index;

  return (
    <section
      className={`erp-card erp-table${fill ? ' is-fill' : ''}${refreshing ? ' is-refreshing' : ''}${cards ? ' is-cards' : ''}`}
      aria-busy={loading}
    >
      {refreshing && <div className="erp-loadline" />}
      {header && <div className="erp-table__head">{header}</div>}
      {selected.length > 0 && (
        <div className="erp-table__bar has-selection">
          <span className="erp-table__selcount">
            {t('table.selected', { count: selected.length })}
          </span>
          <span className="erp-table__sep" />
          {bulkActions && <ActionGroup actions={bulkActions(selected)} size="small" />}
          <button
            type="button"
            className="erp-linkbtn is-muted"
            onClick={() => selection?.onChange([])}
          >
            {t('table.clearSelection')}
          </button>
        </div>
      )}

      {cards ? (
        <CardList<T>
          columns={hasActions ? visibleColumns.slice(0, -1) : visibleColumns}
          actions={hasActions ? visibleColumns.at(-1) : undefined}
          rows={tableProps.dataSource ?? []}
          rowKey={keyOf}
          onRow={tableProps.onRow}
          headingOf={headingOf}
          selection={selection}
          empty={typeof emptyText === 'function' ? emptyText() : emptyText}
        />
      ) : (
        <div className="erp-table__scroll">
          <Table<T>
            size="middle"
            columns={
              headingOf ? copyColumns.map(headed(headingOf, copyColumns.length)) : copyColumns
            }
            pagination={false}
            scroll={{ x: 'max-content' }}
            rowSelection={
              selection
                ? {
                    selectedRowKeys: selected,
                    onChange: (keys) => selection.onChange(keys),
                    columnWidth: 44,
                    preserveSelectedRowKeys: true,
                  }
                : undefined
            }
            locale={{ ...locale, emptyText }}
            summary={hasTotals ? totalsRow : undefined}
            {...tableProps}
            components={{
              ...tableProps.components,
              header: { ...tableProps.components?.header, cell: ResizableHeaderCell },
            }}
            onChange={onChange}
          />
        </div>
      )}

      {cards && hasTotals && (
        <dl className="erp-dl-inline erp-table__totals">
          {visibleColumns
            .filter((column) => totals[String(column.key)] !== undefined)
            .map((column) => (
              <Fragment key={column.key}>
                <dt>{column.title as ReactNode}</dt>
                <dd>{totals[String(column.key)]}</dd>
              </Fragment>
            ))}
        </dl>
      )}

      {pagination && range && (
        <footer className="erp-table__foot">
          <span className="erp-table__range">
            {t('table.showing')}{' '}
            <b>
              {range.from === range.to
                ? formatNumber(range.from)
                : `${formatNumber(range.from)}–${formatNumber(range.to)}`}
            </b>{' '}
            {t('table.of')} <b>{formatNumber(pagination.total)}</b>
          </span>
          <span className="erp-table__pager">
            <span className="erp-table__rows">{t('table.rows')}</span>
            <PhoneForm active={screens.md === false}>
              <AppSelect
                size="small"
                className="erp-table__size"
                aria-label={t('table.rowsPerPage')}
                value={pagination.pageSize}
                onChange={(size) => pagination.onChange(1, size)}
                options={(pagination.pageSizeOptions ?? PAGE_SIZE_OPTIONS).map((n) => ({
                  value: n,
                  label:
                    n === PAGE_SIZE_ALL
                      ? t('table.all')
                      : cards
                        ? t('table.perPage', { size: n })
                        : String(n),
                }))}
              />
            </PhoneForm>
            <Pagination
              className="erp-pagination"
              size="small"
              simple={screens.sm === false}
              showSizeChanger={false}
              current={pagination.page}
              pageSize={pageSize}
              total={pagination.total}
              onChange={(page) => pagination.onChange(page, pagination.pageSize)}
            />
          </span>
        </footer>
      )}
    </section>
  );
}
