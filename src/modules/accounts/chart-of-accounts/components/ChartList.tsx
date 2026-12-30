import { App, type TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PrintTable, useAttempt, type PrintColumn } from '@/kits/documents';
import {
  EXPORT_DATE_FORMAT,
  MASTER_PAGE_SIZES,
  messageOf,
  type StatusView,
} from '@/kits/master-data';
import { useListState } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import {
  AppIcon,
  ListPageLayout,
  PAGE_SIZE_ALL,
  PrintSheet,
  SoftTag,
  StatusTag,
  type RowAction,
} from '@/shared/ui';
import { downloadXlsx, formatMoney } from '@/shared/utils';
import { useChart, useDeleteChartNode, useSetChartStatus } from '../api';
import { CHART_EXPORT_FILE, CHART_LOCATION, EXPORT_INDENT } from '../constants';
import { branchKeys, childType, filterChart, nodeText, rulesOf, toRows } from '../tree';
import type { ChartFilters, ChartNode, ChartTarget } from '../types';
import { ChartName } from './ChartName';

const NO_FILTERS: ChartFilters = { group: null };

export const ChartList = memo(function ChartList({
  onOpenForm,
}: {
  onOpenForm: (target: ChartTarget) => void;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const bu = useBu();
  const access = usePermission(CHART_LOCATION);
  const attempt = useAttempt();
  const setStatus = useSetChartStatus();
  const remove = useDeleteChartNode();
  const list = useListState<ChartFilters, StatusView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: PAGE_SIZE_ALL,
  });
  const { search, view, group, page, pageSize } = list.query;
  const query = useChart();
  const [printing, setPrinting] = useState(false);
  const [folded, setFolded] = useState({ scope: '', keys: [] as string[] });

  const chart = query.data ?? [];
  const found = filterChart(chart, { search, view, group });
  const scope = JSON.stringify([search, view, group]);
  const closed = folded.scope === scope ? folded.keys : [];
  const rows = toRows(found, closed);
  const allRows = toRows(found);
  const pageRows =
    pageSize === PAGE_SIZE_ALL ? rows : rows.slice((page - 1) * pageSize, page * pageSize);

  const fold = (keys: string[]) => setFolded({ scope, keys });
  const toggle = ({ key }: ChartNode) =>
    fold(closed.includes(key) ? closed.filter((other) => other !== key) : [...closed, key]);

  const statusText = ({ isActive }: ChartNode) =>
    isActive === undefined ? '' : t(isActive ? 'master.active' : 'master.inactive');

  const rowActions = (row: ChartNode): RowAction[] => {
    const rules = rulesOf(row);
    const name = nodeText(row);
    const next = !row.isActive;
    const switchLabel = t(next ? 'master.activate' : 'master.deactivate');
    return [
      {
        key: 'add',
        label: rules.canAdd ? t(`chart.new.${childType(row)}`) : '',
        icon: <AppIcon name="plus" />,
        hidden: !access.create || !rules.canAdd,
        onClick: () => onOpenForm({ parent: row }),
      },
      {
        key: 'edit',
        label: t('master.edit'),
        icon: <AppIcon name="edit" />,
        hidden: !access.edit || !rules.canEdit,
        onClick: () => onOpenForm({ parent: row.parents.at(-1)!, node: row }),
      },
      {
        key: 'delete',
        label: t('master.delete'),
        icon: <AppIcon name="delete" />,
        danger: true,
        hidden: !access.delete || !rules.canDelete,
        confirm: {
          title: t('master.deleteTitle', { name }),
          description: t('chart.deleteText'),
          okText: t('master.delete'),
          danger: true,
        },
        onClick: () =>
          attempt(async () => {
            await remove.mutateAsync(row);
            void message.success(t('master.deleted', { name }));
          }),
      },
      {
        key: 'status',
        label: switchLabel,
        icon: <AppIcon name={row.isActive ? 'toggle-on' : 'toggle-off'} />,
        checked: !!row.isActive,
        hidden: !access.edit || !rules.canSwitch,
        confirm:
          row.type === 'category'
            ? {
                title: `${switchLabel}: ${name}`,
                description: t(next ? 'chart.activateText' : 'chart.deactivateText'),
                okText: switchLabel,
              }
            : undefined,
        onClick: () =>
          attempt(async () => {
            await setStatus.mutateAsync({ row, isActive: next });
            void message.success(t(next ? 'master.activated' : 'master.deactivated', { name }));
          }),
      },
    ];
  };

  const columns: TableColumnsType<ChartNode> = [
    {
      key: 'name',
      title: t('chart.name'),
      render: (_value, row) => (
        <ChartName node={row} isOpen={!closed.includes(row.key)} onToggle={() => toggle(row)} />
      ),
    },
    {
      key: 'code',
      title: t('chart.code'),
      render: (_value, row) => <SoftTag>{row.code}</SoftTag>,
    },
    { key: 'type', title: t('chart.type'), render: (_value, row) => t(`chart.type.${row.type}`) },
    {
      key: 'amount',
      title: t('chart.amount'),
      align: 'end',
      render: (_value, row) => formatMoney(row.amount),
    },
    {
      key: 'status',
      title: t('master.colStatus'),
      fixed: 'right',
      isCopy: false,
      render: (_value, row) =>
        row.isActive === undefined ? (
          '—'
        ) : (
          <StatusTag tone={row.isActive ? 'success' : 'neutral'} dot>
            {statusText(row)}
          </StatusTag>
        ),
    },
  ];

  const printColumns: PrintColumn<ChartNode>[] = [
    { key: 'code', title: t('chart.code'), render: (row) => row.code },
    { key: 'name', title: t('chart.name'), render: (row) => <ChartName node={row} /> },
    { key: 'type', title: t('chart.type'), render: (row) => t(`chart.type.${row.type}`) },
    {
      key: 'amount',
      title: t('chart.amount'),
      isNumber: true,
      render: (row) => formatMoney(row.amount, { symbol: false }),
    },
    { key: 'status', title: t('master.colStatus'), render: statusText },
  ];

  const exportRows = () =>
    attempt(() =>
      downloadXlsx(`${CHART_EXPORT_FILE}_${dayjs().format(EXPORT_DATE_FORMAT)}`, allRows, [
        { header: t('chart.code'), value: (row) => row.code },
        {
          header: t('chart.name'),
          value: (row) => EXPORT_INDENT.repeat(row.parents.length) + row.name,
        },
        { header: t('chart.type'), value: (row) => t(`chart.type.${row.type}`) },
        { header: t('chart.amount'), value: (row) => row.amount },
        { header: t('master.colStatus'), value: statusText },
      ]),
    );

  return (
    <>
      <ListPageLayout<ChartNode, ChartFilters, StatusView>
        title={t('chart.title')}
        subtitle={t('chart.subtitle')}
        actions={[
          {
            key: 'fold',
            label: t(closed.length ? 'chart.expandAll' : 'chart.collapseAll'),
            icon: <AppIcon name={closed.length ? 'down' : 'right'} />,
            disabled: !rows.length,
            onClick: () => fold(closed.length ? [] : branchKeys(found)),
          },
          {
            key: 'print',
            label: t('document.print'),
            icon: <AppIcon name="print" />,
            disabled: !rows.length,
            onClick: () => setPrinting(true),
          },
          {
            key: 'export',
            label: t('master.export'),
            icon: <AppIcon name="download" />,
            disabled: !rows.length,
            onClick: exportRows,
          },
        ]}
        state={list}
        search={{ label: t('chart.searchLabel'), placeholder: t('chart.searchPlaceholder') }}
        filters={[
          {
            key: 'group',
            label: t('chart.type.group'),
            options: chart.map((item) => ({ value: String(item.id), label: item.name })),
          },
        ]}
        views={[
          { key: 'all', label: t('master.viewAll') },
          { key: 'active', label: t('master.viewActive') },
          { key: 'inactive', label: t('master.viewInactive') },
        ]}
        columns={columns}
        rowActions={access.create || access.edit || access.delete ? rowActions : undefined}
        rows={pageRows}
        rowKey="key"
        total={rows.length}
        loading={query.isFetching}
        pageSizeOptions={MASTER_PAGE_SIZES}
        defaultHidden={[]}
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
            : { title: t('common.noMatchTitle'), description: t('common.noMatchText') }
        }
      />
      {printing && (
        <PrintSheet title={t('chart.title')} onDone={() => setPrinting(false)}>
          <header>
            <h1>{bu.name}</h1>
            <p>{bu.address}</p>
            <h2>{t('chart.title')}</h2>
          </header>
          <PrintTable columns={printColumns} lines={allRows} />
        </PrintSheet>
      )}
    </>
  );
});
