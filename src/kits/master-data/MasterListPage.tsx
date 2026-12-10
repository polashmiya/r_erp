import { App, type TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ListFilters, ListState } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import {
  AppIcon,
  ListPageLayout,
  StatusTag,
  useUndoMessage,
  type ActionItem,
  type RowAction,
} from '@/shared/ui';
import { downloadXlsx, formatDate, type CsvColumn } from '@/shared/utils';
import {
  clientList,
  STATUS_SORT,
  UPDATED_SORT,
  type MasterRecord,
  type StatusView,
} from './client-list';
import { EXPORT_DATE_FORMAT, MASTER_PAGE_SIZES } from './constants';
import type { CrudApi } from './crud-api';
import { messageOf } from './message';

export interface MasterListPageProps<Row, Values> {
  location: string;
  api: CrudApi<Row, Values>;
  record: MasterRecord<Row>;
  list: ListState<ListFilters, StatusView>;
  title: string;
  subtitle: ReactNode;
  newLabel: string;
  search: { label: string; placeholder: string };
  columns: TableColumnsType<Row>;
  exportColumns: CsvColumn<Row>[];
  exportFile: string;
  empty: { title: string; description: string };
  onCreate: () => void;
  onEdit: (row: Row) => void;
}

const SHOW_ALL_COLUMNS: string[] = [];

export function MasterListPage<Row extends object, Values>({
  location,
  api,
  record,
  list,
  title,
  subtitle,
  newLabel,
  search,
  columns,
  exportColumns,
  exportFile,
  empty,
  onCreate,
  onEdit,
}: MasterListPageProps<Row, Values>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const access = usePermission(location);
  const showUndo = useUndoMessage();
  const listQuery = api.useList();
  const setStatus = api.useSetStatus();
  const [pending, setPending] = useState<Record<number, boolean>>({});

  const isActive = (row: Row) => pending[record.id(row)] ?? record.isActive(row);
  const result = clientList(listQuery.data ?? [], list.query, { ...record, isActive });
  const statusText = (row: Row) => (isActive(row) ? t('master.active') : t('master.inactive'));
  const updatedText = (row: Row) => formatDate(record.updatedAt(row));

  const changeStatus = async (row: Row, next: boolean, undoable = true) => {
    const id = record.id(row);
    if (id in pending) return;
    setPending((current) => ({ ...current, [id]: next }));
    try {
      await setStatus.mutateAsync({ row, isActive: next });
      const text = t(next ? 'master.activated' : 'master.deactivated', { name: record.name(row) });
      if (undoable) showUndo(text, () => void changeStatus(row, !next, false));
      else void message.success(text);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    } finally {
      setPending(({ [id]: _, ...rest }) => rest);
    }
  };

  const exportRows = () => {
    const file = `${exportFile}_${dayjs().format(EXPORT_DATE_FORMAT)}`;
    downloadXlsx(file, result.rows, [
      ...exportColumns,
      { header: t('master.colUpdated'), value: updatedText },
      { header: t('master.colStatus'), value: statusText },
    ]).catch((error: unknown) => void message.error(messageOf(error, t('master.failed'))));
  };

  const rowActions = (row: Row): RowAction[] => [
    {
      key: 'edit',
      label: t('master.edit'),
      icon: <AppIcon name="edit" />,
      onClick: () => onEdit(row),
    },
    {
      key: 'status',
      label: isActive(row) ? t('master.deactivate') : t('master.activate'),
      icon: <AppIcon name={isActive(row) ? 'toggle-on' : 'toggle-off'} />,
      checked: isActive(row),
      onClick: () => changeStatus(row, !isActive(row)),
    },
  ];

  const trailingColumns: TableColumnsType<Row> = [
    {
      key: UPDATED_SORT,
      title: t('master.colUpdated'),
      sorter: true,
      render: (_value, row) => updatedText(row),
    },
    {
      key: STATUS_SORT,
      title: t('master.colStatus'),
      fixed: 'right',
      isCopy: false,
      sorter: true,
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
    <ListPageLayout<Row, ListFilters, StatusView>
      title={title}
      subtitle={subtitle}
      actions={[
        {
          key: 'export',
          label: t('master.export'),
          icon: <AppIcon name="download" />,
          disabled: result.total === 0,
          onClick: exportRows,
        },
        newAction,
      ]}
      state={list}
      search={search}
      views={[
        { key: 'all', label: t('master.viewAll'), count: result.counts.all },
        { key: 'active', label: t('master.viewActive'), count: result.counts.active },
        { key: 'inactive', label: t('master.viewInactive'), count: result.counts.inactive },
      ]}
      columns={[...columns, ...trailingColumns]}
      rowActions={access.edit ? rowActions : undefined}
      onRowClick={access.edit ? onEdit : undefined}
      rows={result.pageRows}
      rowKey={record.id}
      total={result.total}
      loading={listQuery.isFetching}
      pageSizeOptions={MASTER_PAGE_SIZES}
      defaultHidden={SHOW_ALL_COLUMNS}
      empty={
        listQuery.isError
          ? {
              title: t('master.loadFailed'),
              description: messageOf(listQuery.error, t('master.failed')),
              actions: [
                {
                  key: 'retry',
                  label: t('master.retry'),
                  icon: <AppIcon name="reload" />,
                  onClick: () => void listQuery.refetch(),
                },
              ],
            }
          : { ...empty, actions: access.create ? [newAction] : undefined }
      }
    />
  );
}
