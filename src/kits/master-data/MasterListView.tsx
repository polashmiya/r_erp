import { App, type TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApiError } from '@/shared/api';
import type { ListFilters, ListState } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  ListPageLayout,
  PAGE_SIZE_OPTIONS,
  StatusTag,
  type ActionItem,
  type ListFilterDef,
  type RowAction,
} from '@/shared/ui';
import { downloadXlsx, formatDate, type CsvColumn } from '@/shared/utils';
import { STATUS_SORT, UPDATED_SORT, type MasterRecord, type StatusView } from './client-list';
import { EXPORT_DATE_FORMAT, MASTER_PAGE_SIZES } from './constants';
import type { ListApi, StatusCounts } from './crud-api';
import { messageOf } from './message';
import type { useRowStatus } from './useRowStatus';

export interface MasterSource<Row> {
  rows: Row[];
  total: number;
  counts?: StatusCounts;
  query: {
    isFetching: boolean;
    isError: boolean;
    error: ApiError | null;
    refetch: () => unknown;
  };
  fetchAll: () => Promise<Row[]>;
}

export interface MasterListViewProps<Row, Filters extends ListFilters = ListFilters> {
  location: string;
  api: ListApi<Row>;
  record: MasterRecord<Row>;
  source: MasterSource<Row>;
  status: ReturnType<typeof useRowStatus<Row>>;
  list: ListState<Filters, StatusView>;
  title: string;
  subtitle: ReactNode;
  newLabel: string;
  search: { label: string; placeholder: string };
  filters?: ListFilterDef<Filters>[];
  columns: TableColumnsType<Row>;
  exportColumns: CsvColumn<Row>[];
  exportFile: string;
  empty: { title: string; description: string };
  pageActions?: ActionItem[];
  moreActions?: (row: Row) => RowAction[];
  deleteText?: (row: Row) => string;
  rowHref?: (row: Row) => string;
  preview?: boolean;
  previewContent?: (row: Row) => ReactNode;
  onCreate: () => void;
  onEdit: (row: Row) => void;
}

const SHOW_ALL_COLUMNS: string[] = [];

export function MasterListView<Row extends object, Filters extends ListFilters>({
  location,
  api,
  record,
  source,
  status,
  list,
  title,
  subtitle,
  newLabel,
  search,
  filters,
  columns,
  exportColumns,
  exportFile,
  empty,
  pageActions = [],
  moreActions,
  deleteText,
  rowHref,
  preview,
  previewContent,
  onCreate,
  onEdit,
}: MasterListViewProps<Row, Filters>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const access = usePermission(location);
  const remove = api.useDelete();
  const canDelete = !!remove && access.delete;
  const { isActive, changeStatus } = status;
  const { rows, total, counts, query } = source;
  const client = api.mode === 'client';
  const { updatedAt } = record;

  const statusText = (row: Row) => (isActive(row) ? t('master.active') : t('master.inactive'));

  const exportRows = async () => {
    try {
      await downloadXlsx(
        `${exportFile}_${dayjs().format(EXPORT_DATE_FORMAT)}`,
        await source.fetchAll(),
        [
          ...exportColumns,
          ...(updatedAt
            ? [{ header: t('master.colUpdated'), value: (row: Row) => formatDate(updatedAt(row)) }]
            : []),
          { header: t('master.colStatus'), value: statusText },
        ],
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const deleteRow = async (row: Row) => {
    try {
      await remove?.mutateAsync(row);
      if (rows.length === 1 && list.page > 1) list.changePage(list.page - 1, list.pageSize);
      void message.success(t('master.deleted', { name: record.name(row) }));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const lockable = (label: string, reason?: string | null) => ({
    label: reason ? `${label}: ${reason}` : label,
    disabled: !!reason,
  });

  const rowActions = (row: Row): RowAction[] => [
    ...(moreActions?.(row) ?? []),
    {
      key: 'edit',
      ...lockable(t('master.edit'), record.locks?.(row).edit),
      icon: <AppIcon name="edit" />,
      hidden: !access.edit,
      onClick: () => onEdit(row),
    },
    {
      key: 'delete',
      ...lockable(t('master.delete'), record.locks?.(row).delete),
      icon: <AppIcon name="delete" />,
      danger: true,
      hidden: !canDelete,
      confirm: {
        title: t('master.deleteTitle', { name: record.name(row) }),
        description: deleteText?.(row) ?? t('master.deleteText'),
        okText: t('master.delete'),
        danger: true,
      },
      onClick: () => deleteRow(row),
    },
    {
      key: 'status',
      ...lockable(
        isActive(row) ? t('master.deactivate') : t('master.activate'),
        record.locks?.(row).status,
      ),
      icon: <AppIcon name={isActive(row) ? 'toggle-on' : 'toggle-off'} />,
      checked: isActive(row),
      hidden: !access.edit,
      onClick: () => changeStatus(row, !isActive(row)),
    },
  ];
  const hasRowActions = access.edit || canDelete || !!moreActions;

  const trailingColumns: TableColumnsType<Row> = [
    ...(updatedAt
      ? [
          {
            key: UPDATED_SORT,
            title: t('master.colUpdated'),
            sorter: client,
            render: (_value: unknown, row: Row) => formatDate(updatedAt(row)),
          },
        ]
      : []),
    {
      key: STATUS_SORT,
      title: t('master.colStatus'),
      fixed: 'right',
      isCopy: false,
      sorter: client,
      render: (_value, row) => (
        <StatusTag tone={isActive(row) ? 'success' : 'neutral'} dot>
          {statusText(row)}
        </StatusTag>
      ),
    },
  ];

  const newAction: ActionItem = {
    key: 'new',
    label: newLabel,
    icon: <AppIcon name="plus" />,
    variant: 'primary',
    hidden: !access.create,
    onClick: onCreate,
  };

  return (
    <ListPageLayout<Row, Filters, StatusView>
      title={title}
      subtitle={subtitle}
      actions={[
        {
          key: 'export',
          label: t('master.export'),
          icon: <AppIcon name="download" />,
          disabled: total === 0,
          onClick: exportRows,
        },
        ...pageActions,
        newAction,
      ]}
      state={list}
      search={search}
      filters={filters}
      views={[
        { key: 'all', label: t('master.viewAll'), count: counts?.all },
        { key: 'active', label: t('master.viewActive'), count: counts?.active },
        { key: 'inactive', label: t('master.viewInactive'), count: counts?.inactive },
      ]}
      columns={[...columns, ...trailingColumns]}
      rowActions={hasRowActions ? rowActions : undefined}
      onRowClick={!rowHref && access.edit ? onEdit : undefined}
      rowHref={rowHref}
      preview={preview}
      previewContent={previewContent}
      rows={rows}
      rowKey={record.id}
      total={total}
      loading={query.isFetching}
      pageSizeOptions={client ? MASTER_PAGE_SIZES : PAGE_SIZE_OPTIONS}
      defaultHidden={SHOW_ALL_COLUMNS}
      empty={
        query.isError
          ? {
              title: t('master.loadFailed'),
              description: messageOf(query.error, t('master.failed')),
              actions: [
                {
                  key: 'retry',
                  label: t('master.retry'),
                  icon: <AppIcon name="reload" />,
                  onClick: () => void query.refetch(),
                },
              ],
            }
          : { ...empty, actions: access.create ? [newAction] : undefined }
      }
    />
  );
}
