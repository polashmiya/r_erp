import { App, type TableColumnsType } from 'antd';
import { useEffect, type Key, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toFilterOptions, useBranchOptions, useWarehouseOptions } from '@/kits/lookups';
import { MASTER_PAGE_SIZE, messageOf } from '@/kits/master-data';
import { useListState, type ListFilters } from '@/shared/hooks';
import { useBu } from '@/shared/session';
import {
  AppIcon,
  ListPageLayout,
  type ActionItem,
  type ListFilterDef,
  type RowAction,
} from '@/shared/ui';
import { downloadXlsx, type CsvColumn } from '@/shared/utils';
import type { DocumentListApi } from './api';
import { SupplierSelect } from './SupplierSelect';

const SHOW_ALL_COLUMNS: string[] = [];

export interface DocumentFilters extends ListFilters {
  fromDate: string | null;
  toDate: string | null;
}

interface SupplierRow {
  SupplierName?: string | null;
  supplierName?: string | null;
}

export interface DocumentListPageProps<
  Row extends object,
  Totals,
  Filters extends DocumentFilters,
> {
  text: string;
  api: DocumentListApi<Row, Totals, Filters>;
  defaultFilters: Filters;
  filters?: ListFilterDef<Filters>[];
  columns: TableColumnsType<Row>;
  totalsOf?: (totals: Totals) => Record<string, ReactNode>;
  totalsLabel?: string;
  summary?: ReactNode;
  rowKey: Extract<keyof Row, string>;
  hrefOf?: (row: Row) => string | null;
  onRowClick?: (row: Row) => void;
  rowActions: (row: Row) => RowAction[];
  bulkActions?: (rows: Row[]) => ActionItem[];
  newAction?: ActionItem;
  exportFile: string;
  exportColumns: CsvColumn<Partial<Row>>[];
  exportTotals?: (totals: Totals) => Partial<Row>;
}

export function DocumentListPage<Row extends object, Totals, Filters extends DocumentFilters>({
  text,
  api,
  defaultFilters,
  filters: extraFilters = [],
  columns,
  totalsOf,
  totalsLabel,
  summary,
  rowKey,
  hrefOf,
  onRowClick,
  rowActions,
  bulkActions,
  newAction,
  exportFile,
  exportColumns,
  exportTotals,
}: DocumentListPageProps<Row, Totals, Filters>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const bu = useBu();
  const list = useListState<Filters>({ filters: defaultFilters, pageSize: MASTER_PAGE_SIZE });
  const filters: ListFilters = list.filters;
  const { page, pageSize, search } = list.query;
  const { changePage } = list;
  const query = { filters: list.filters, search, page, pageSize };
  const documents = api.useList(query);
  const fetchPage = api.useFetchPage();
  const branches = useBranchOptions();
  const warehouses = useWarehouseOptions(Number(filters.branchId) || undefined);
  const rows = documents.data?.Items;
  const firstRow: SupplierRow | undefined = rows?.[0];
  const total = documents.data?.TotalCount ?? 0;
  const totals = documents.data?.Totals;
  const lastPage = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => {
    if (documents.isSuccess && !documents.isPlaceholderData && page > lastPage)
      changePage(lastPage, pageSize);
  }, [documents.isSuccess, documents.isPlaceholderData, page, lastPage, pageSize, changePage]);

  const selectedRows = rows?.filter((row) => list.selected.includes(row[rowKey] as Key)) ?? [];

  const has = (key: string) => key in defaultFilters;
  const filterDefs = [
    { key: 'fromDate', toKey: 'toDate', type: 'dateRange', label: t('document.date') },
    ...extraFilters,
    ...(has('supplierId')
      ? [
          {
            key: 'supplierId',
            label: t('document.supplier'),
            render: (value: string | null, onChange: (value: string | null) => void) => (
              <SupplierSelect
                className="erp-w-full"
                aria-label={t('document.supplier')}
                placeholder={t('document.supplier')}
                value={value ? Number(value) : undefined}
                savedName={firstRow?.SupplierName ?? firstRow?.supplierName ?? undefined}
                onChange={(next) => onChange(next ? String(next) : null)}
              />
            ),
          },
        ]
      : []),
    ...(has('branchId')
      ? [
          {
            key: 'branchId',
            label: t('document.branch'),
            options: toFilterOptions(branches.data),
          },
        ]
      : []),
    ...(has('warehouseId') && filters.branchId
      ? [
          {
            key: 'warehouseId',
            label: t('document.warehouse'),
            options: toFilterOptions(warehouses.data),
          },
        ]
      : []),
  ] as ListFilterDef<Filters>[];

  const exportRows = async () => {
    try {
      const all = await fetchPage({ ...query, page: 1, pageSize: total });
      await downloadXlsx<Partial<Row>>(
        [exportFile, filters.fromDate, filters.toDate].filter(Boolean).join('_'),
        [...all.Items, ...(exportTotals ? [exportTotals(all.Totals)] : [])],
        exportColumns,
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  return (
    <ListPageLayout<Row, Filters, string>
      title={t(`${text}.title`)}
      subtitle={t(`${text}.subtitle`, { unit: bu.name })}
      actions={[
        {
          key: 'export',
          label: t('master.export'),
          icon: <AppIcon name="download" />,
          disabled: total === 0,
          onClick: exportRows,
        },
        ...(newAction ? [newAction] : []),
      ]}
      summary={summary}
      state={{ ...list, selected: selectedRows.map((row) => row[rowKey] as Key) }}
      search={{ label: t(`${text}.searchLabel`), placeholder: t(`${text}.searchPlaceholder`) }}
      filters={filterDefs}
      columns={columns}
      defaultHidden={SHOW_ALL_COLUMNS}
      totals={totals && totalsOf?.(totals)}
      totalsLabel={totalsLabel}
      rowActions={rowActions}
      selectable={!!bulkActions}
      bulkActions={bulkActions && (() => bulkActions(selectedRows))}
      rowHref={hrefOf}
      onRowClick={onRowClick}
      rows={rows}
      rowKey={rowKey}
      total={total}
      loading={documents.isFetching}
      empty={
        documents.isError
          ? {
              title: t('master.loadFailed'),
              description: messageOf(documents.error, t('master.failed')),
              actions: [
                {
                  key: 'retry',
                  label: t('master.retry'),
                  icon: <AppIcon name="reload" />,
                  onClick: () => void documents.refetch(),
                },
              ],
            }
          : {
              title: t(`${text}.emptyTitle`),
              description: t(`${text}.emptyText`),
              actions: newAction && [newAction],
            }
      }
    />
  );
}
