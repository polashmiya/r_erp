import { App, type TableColumnsType } from 'antd';
import { useTranslation } from 'react-i18next';
import { toFilterOptions } from '@/kits/lookups';
import { MASTER_PAGE_SIZE, messageOf } from '@/kits/master-data';
import { useDisclosure, useListState } from '@/shared/hooks';
import { AppDrawer, AppIcon, AppModal, InitialsTile, ListPageLayout, TitleCell } from '@/shared/ui';
import { downloadXlsx, formatDateTime, type CsvColumn } from '@/shared/utils';
import { useActivityReport, useActivityUsers, useFetchAllActivity } from '../api';
import { ActivityDetails } from '../components/ActivityDetails';
import { ActivitySummary } from '../components/ActivitySummary';
import { EventTag } from '../components/EventTag';
import { ACTIVITY_EVENTS, ACTIVITY_EXPORT_FILE } from '../constants';
import type { ActivityFilters, ActivityRowDto, ActivitySort } from '../types';

const NO_FILTERS: ActivityFilters = { user: null, event: null, from: null, to: null };
const SHOW_ALL_COLUMNS: string[] = [];

const activityTime = (row: ActivityRowDto) =>
  formatDateTime(`${row.activityDate}T${row.activityTime}`);

export function UserActivityPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const list = useListState<ActivityFilters, string, ActivitySort>({
    filters: NO_FILTERS,
    sort: { field: 'date', order: 'desc' },
    pageSize: MASTER_PAGE_SIZE,
  });
  const { page, pageSize, search, sort } = list.query;
  const query = { filters: list.filters, search, sort };
  const report = useActivityReport(query, { page, pageSize });
  const users = useActivityUsers();
  const fetchAll = useFetchAllActivity();
  const details = useDisclosure<ActivityRowDto>();
  const summary = useDisclosure();
  const total = report.data?.totalRecords ?? 0;

  const columns: TableColumnsType<ActivityRowDto> = [
    {
      key: 'date',
      title: t('userActivity.colTime'),
      sorter: true,
      render: (_value, row) => activityTime(row),
    },
    {
      key: 'user',
      title: t('userActivity.colUser'),
      sorter: true,
      render: (_value, row) => (
        <TitleCell
          leading={<InitialsTile name={row.userName ?? ''} index={row.userId ?? 0} />}
          title={<span className="erp-master-name">{row.userName ?? row.userLoginId}</span>}
        />
      ),
    },
    {
      key: 'event',
      title: t('userActivity.colEvent'),
      sorter: true,
      render: (_value, row) => <EventTag event={row.eventType} />,
    },
    { key: 'module', title: t('userActivity.colModule'), dataIndex: 'moduleName', sorter: true },
    { key: 'screen', title: t('userActivity.colScreen'), dataIndex: 'screenName', sorter: true },
    { key: 'action', title: t('userActivity.colAction'), dataIndex: 'actionName', sorter: true },
    {
      key: 'reference',
      title: t('userActivity.colReference'),
      dataIndex: 'referenceNo',
      sorter: true,
    },
    {
      key: 'device',
      title: t('userActivity.colDevice'),
      render: (_value, row) => row.deviceName ?? row.deviceType,
    },
    { key: 'ip', title: t('userActivity.colIp'), dataIndex: 'deviceIPAddress' },
  ];

  const exportColumns: CsvColumn<ActivityRowDto>[] = [
    { header: t('userActivity.colTime'), value: activityTime },
    { header: t('userActivity.colUser'), value: (row) => row.userName ?? row.userLoginId },
    { header: t('userActivity.colEvent'), value: (row) => row.eventType },
    { header: t('userActivity.colModule'), value: (row) => row.moduleName },
    { header: t('userActivity.colScreen'), value: (row) => row.screenName },
    { header: t('userActivity.colAction'), value: (row) => row.actionName },
    { header: t('userActivity.description'), value: (row) => row.description },
    { header: t('userActivity.colReference'), value: (row) => row.referenceNo },
    { header: t('userActivity.colDevice'), value: (row) => row.deviceName ?? row.deviceType },
    { header: t('userActivity.colIp'), value: (row) => row.deviceIPAddress },
    { header: t('userActivity.duration'), value: (row) => row.durationSeconds },
  ];

  const exportRows = async () => {
    try {
      await downloadXlsx(ACTIVITY_EXPORT_FILE, await fetchAll(query, total), exportColumns);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  return (
    <>
      <ListPageLayout<ActivityRowDto, ActivityFilters, string, ActivitySort>
        title={t('userActivity.title')}
        subtitle={t('userActivity.subtitle')}
        actions={[
          {
            key: 'summary',
            label: t('userActivity.summary'),
            icon: <AppIcon name="bar-chart" />,
            disabled: total === 0,
            onClick: () => summary.onOpen(),
          },
          {
            key: 'export',
            label: t('master.export'),
            icon: <AppIcon name="download" />,
            disabled: total === 0,
            onClick: exportRows,
          },
        ]}
        state={list}
        search={{
          label: t('userActivity.searchLabel'),
          placeholder: t('userActivity.searchPlaceholder'),
        }}
        filters={[
          { key: 'user', label: t('userActivity.colUser'), options: toFilterOptions(users.data) },
          {
            key: 'event',
            label: t('userActivity.colEvent'),
            options: ACTIVITY_EVENTS.map((event) => ({
              value: event,
              label: t(`userActivity.event.${event}`),
            })),
          },
          { key: 'from', toKey: 'to', type: 'dateRange', label: t('userActivity.period') },
        ]}
        columns={columns}
        defaultHidden={SHOW_ALL_COLUMNS}
        rowActions={(row) => [
          {
            key: 'view',
            label: t('userActivity.view'),
            icon: <AppIcon name="eye" />,
            onClick: () => details.onOpen(row),
          },
        ]}
        onRowClick={(row) => details.onOpen(row)}
        rows={report.data?.details}
        rowKey="activityLogID"
        total={total}
        loading={report.isFetching}
        empty={
          report.isError
            ? {
                title: t('userActivity.loadFailed'),
                description: messageOf(report.error, t('master.failed')),
                actions: [
                  {
                    key: 'retry',
                    label: t('master.retry'),
                    icon: <AppIcon name="reload" />,
                    onClick: () => void report.refetch(),
                  },
                ],
              }
            : { title: t('userActivity.emptyTitle'), description: t('userActivity.emptyText') }
        }
      />
      <AppModal
        open={details.open}
        onClose={details.onClose}
        size="lg"
        hideFooter
        title={t('userActivity.detailsTitle')}
        subtitle={details.data && `#${details.data.activityLogID}`}
      >
        {details.data && <ActivityDetails row={details.data} />}
      </AppModal>
      <AppDrawer
        open={summary.open}
        onClose={summary.onClose}
        title={t('userActivity.summary')}
        subtitle={
          report.data &&
          t('userActivity.summaryText', {
            total: report.data.summary.totalActivity,
            users: report.data.summary.activeUsers,
          })
        }
      >
        {report.data && <ActivitySummary report={report.data} />}
      </AppDrawer>
    </>
  );
}
