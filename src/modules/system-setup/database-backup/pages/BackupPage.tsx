import { App, type TableColumnsType } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MASTER_PAGE_SIZE, messageOf } from '@/kits/master-data';
import { isApiError } from '@/shared/api';
import { useListState } from '@/shared/hooks';
import { usePermission } from '@/shared/session';
import { AppIcon, FormModal, ListPageLayout } from '@/shared/ui';
import {
  downloadXlsx,
  formatBytes,
  formatDateTime,
  formatNumber,
  type CsvColumn,
} from '@/shared/utils';
import {
  fetchAllBackups,
  useActiveBackup,
  useBackupCreators,
  useBackupHistory,
  useBackupSetup,
  useBackupStats,
  useStartBackup,
} from '../api';
import { BackupFormFields } from '../components/BackupFormFields';
import { BackupJobModal } from '../components/BackupJobModal';
import { BackupStatusTag } from '../components/BackupStatusTag';
import { BACKUP_EXPORT_FILE, BACKUP_LOCATION, BACKUP_TYPES } from '../constants';
import { newBackup } from '../rules';
import type {
  BackupFilters,
  BackupHistoryItemDto,
  BackupStartRequestDto,
  BackupView,
} from '../types';

const NO_FILTERS: BackupFilters = { type: null, createdBy: null, from: null, to: null };
const SHOW_ALL_COLUMNS: string[] = [];
const FORBIDDEN = 403;

export function BackupPage() {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const access = usePermission(BACKUP_LOCATION);
  const list = useListState<BackupFilters, BackupView>({
    filters: NO_FILTERS,
    view: 'all',
    pageSize: MASTER_PAGE_SIZE,
  });
  const { page, pageSize, search, view } = list.query;
  const query = { search, status: view ?? 'all', filters: list.filters };
  const history = useBackupHistory(query, page, pageSize);
  const stats = useBackupStats();
  const creators = useBackupCreators();
  const setup = useBackupSetup();
  const active = useActiveBackup();
  const start = useStartBackup();
  const [draft, setDraft] = useState<Partial<BackupStartRequestDto>>();
  const [formOpen, setFormOpen] = useState(false);
  const [openedJob, setOpenedJob] = useState<number | null>();
  const jobId = openedJob === undefined ? active.data?.BackupId : (openedJob ?? undefined);
  const total = history.data?.TotalCount ?? 0;
  const counts = list.hasActiveFilters ? undefined : stats.data;
  const forbidden = isApiError(history.error, FORBIDDEN);

  const typeText = (row: BackupHistoryItemDto) => t(`backup.type.${row.BackupType}`);

  const startBackup = async (values: BackupStartRequestDto) => {
    try {
      const job = await start.mutateAsync(values);
      setOpenedJob(job.BackupId);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  const columns: TableColumnsType<BackupHistoryItemDto> = [
    {
      key: 'file',
      title: t('backup.fileName'),
      render: (_value, row) => <span className="erp-master-name">{row.FileName}</span>,
    },
    { key: 'database', title: t('backup.database'), dataIndex: 'DatabaseName' },
    { key: 'type', title: t('backup.type'), render: (_value, row) => typeText(row) },
    {
      key: 'size',
      title: t('backup.colSize'),
      align: 'end',
      isAmount: true,
      render: (_value, row) => formatBytes(row.FileSizeBytes),
    },
    {
      key: 'duration',
      title: t('backup.colDuration'),
      align: 'end',
      render: (_value, row) =>
        row.DurationSeconds === null
          ? formatNumber(null)
          : t('backup.seconds', { value: formatNumber(row.DurationSeconds) }),
    },
    {
      key: 'createdAt',
      title: t('backup.colCreated'),
      render: (_value, row) => formatDateTime(row.CreatedAt),
    },
    { key: 'createdBy', title: t('backup.colCreatedBy'), dataIndex: 'CreatedBy' },
    {
      key: 'status',
      title: t('backup.colStatus'),
      fixed: 'right',
      isCopy: false,
      render: (_value, row) => <BackupStatusTag status={row.Status} />,
    },
  ];

  const exportColumns: CsvColumn<BackupHistoryItemDto>[] = [
    { header: t('backup.fileName'), value: (row) => row.FileName },
    { header: t('backup.database'), value: (row) => row.DatabaseName },
    { header: t('backup.type'), value: typeText },
    { header: t('backup.colSize'), value: (row) => formatBytes(row.FileSizeBytes) },
    { header: t('backup.durationSeconds'), value: (row) => row.DurationSeconds },
    { header: t('backup.colCreated'), value: (row) => formatDateTime(row.CreatedAt) },
    { header: t('backup.colCreatedBy'), value: (row) => row.CreatedBy },
    { header: t('backup.colStatus'), value: (row) => t(`backup.status.${row.Status}`) },
  ];

  const exportRows = async () => {
    try {
      await downloadXlsx(BACKUP_EXPORT_FILE, await fetchAllBackups(query, total), exportColumns);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  return (
    <>
      <ListPageLayout<BackupHistoryItemDto, BackupFilters, BackupView>
        title={t('backup.title')}
        subtitle={t('backup.subtitle')}
        actions={[
          {
            key: 'export',
            label: t('master.export'),
            icon: <AppIcon name="download" />,
            disabled: total === 0,
            onClick: exportRows,
          },
          {
            key: 'new',
            label: t('backup.new'),
            icon: <AppIcon name="database-export" />,
            variant: 'primary',
            hidden: !access.create,
            disabled: !setup.data,
            onClick: () => {
              if (setup.data) setDraft(newBackup(setup.data));
              setFormOpen(true);
            },
          },
        ]}
        state={list}
        search={{ label: t('backup.searchLabel'), placeholder: t('backup.searchPlaceholder') }}
        views={[
          { key: 'all', label: t('master.viewAll'), count: counts?.TotalBackups },
          {
            key: 'Verified',
            label: t('backup.status.Verified'),
            count: counts?.VerifiedBackups,
          },
          { key: 'Failed', label: t('backup.status.Failed'), count: counts?.FailedBackups },
          {
            key: 'Cancelled',
            label: t('backup.status.Cancelled'),
            count: counts?.CancelledBackups,
          },
        ]}
        filters={[
          {
            key: 'type',
            label: t('backup.type'),
            options: BACKUP_TYPES.map((value) => ({ value, label: t(`backup.type.${value}`) })),
          },
          {
            key: 'createdBy',
            label: t('backup.colCreatedBy'),
            options: creators.data?.map((value) => ({ value, label: value })),
          },
          { key: 'from', toKey: 'to', type: 'dateRange', label: t('backup.period') },
        ]}
        columns={columns}
        defaultHidden={SHOW_ALL_COLUMNS}
        onRowClick={(row) => setOpenedJob(row.BackupId)}
        rows={history.data?.Items}
        rowKey="BackupId"
        total={total}
        loading={history.isFetching}
        empty={
          history.isError
            ? {
                title: forbidden ? t('backup.forbiddenTitle') : t('backup.loadFailed'),
                description: forbidden
                  ? t('backup.forbiddenText')
                  : messageOf(history.error, t('master.failed')),
                actions: [
                  {
                    key: 'retry',
                    label: t('master.retry'),
                    icon: <AppIcon name="reload" />,
                    onClick: () => void history.refetch(),
                  },
                ],
              }
            : { title: t('backup.emptyTitle'), description: t('backup.emptyText') }
        }
      />
      {setup.data && (
        <FormModal<BackupStartRequestDto>
          open={formOpen}
          onClose={() => setFormOpen(false)}
          title={t('backup.new')}
          subtitle={t('backup.newText')}
          submitText={t('backup.start')}
          initialValues={draft}
          onSubmit={startBackup}
        >
          <BackupFormFields setup={setup.data} />
        </FormModal>
      )}
      <BackupJobModal id={jobId} onClose={() => setOpenedJob(null)} />
    </>
  );
}
