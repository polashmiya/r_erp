import { App, Skeleton } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppIcon, AppModal, DescriptionList, ProgressBar, type ActionItem } from '@/shared/ui';
import { formatBytes, formatDateTime, formatNumber } from '@/shared/utils';
import { downloadBackup, useBackupJob, useCancelBackup } from '../api';
import type { BackupJobDto } from '../types';
import { BackupStatusTag } from './BackupStatusTag';

function JobDetails({ job }: { job: BackupJobDto }) {
  const { t } = useTranslation();
  const running = job.Status === 'Running';
  const seconds = running ? job.ElapsedSeconds : job.DurationSeconds;

  return (
    <>
      {running && (
        <div className="erp-form-stack">
          <strong>
            {t('backup.progress', {
              stage: t(`backup.stage.${job.Stage}`, { defaultValue: t('backup.stage.backup') }),
              percent: formatNumber(job.Percent),
            })}
          </strong>
          <ProgressBar percent={job.Percent} label={job.FileName} />
          <span>{t('backup.keepsRunning')}</span>
        </div>
      )}
      <DescriptionList
        columns={2}
        items={[
          {
            key: 'status',
            label: t('backup.colStatus'),
            value: <BackupStatusTag status={job.Status} />,
          },
          { key: 'type', label: t('backup.type'), value: t(`backup.type.${job.BackupType}`) },
          { key: 'database', label: t('backup.database'), value: job.DatabaseName },
          {
            key: 'size',
            label: t('backup.colSize'),
            value: job.FileSizeBytes === null ? null : formatBytes(job.FileSizeBytes),
          },
          {
            key: 'duration',
            label: t('backup.colDuration'),
            value: seconds === null ? null : t('backup.seconds', { value: formatNumber(seconds) }),
          },
          {
            key: 'completed',
            label: t('backup.completedAt'),
            value: job.CompletedAt && formatDateTime(job.CompletedAt),
          },
          { key: 'file', label: t('backup.fileName'), value: job.FileName, wide: true },
          { key: 'path', label: t('backup.path'), value: job.FilePath, wide: true },
          ...(job.ErrorMessage
            ? [{ key: 'error', label: t('backup.error'), value: job.ErrorMessage, wide: true }]
            : []),
          ...(job.Remarks
            ? [{ key: 'remarks', label: t('backup.remarks'), value: job.Remarks, wide: true }]
            : []),
        ]}
      />
    </>
  );
}

export function BackupJobModal({ id, onClose }: { id: number | undefined; onClose: () => void }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const query = useBackupJob(id);
  const cancel = useCancelBackup();
  const job = query.data;

  const cancelJob = async (running: BackupJobDto) => {
    try {
      await cancel.mutateAsync(running.BackupId);
      void message.success(t('backup.cancelling'));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const actions: ActionItem[] = [
    { key: 'close', label: t('backup.close'), variant: 'text', onClick: onClose },
    ...(job
      ? [
          {
            key: 'cancel',
            label: t('backup.cancel'),
            variant: 'danger' as const,
            hidden: job.Status !== 'Running',
            loading: cancel.isPending,
            confirm: {
              title: t('backup.cancelTitle'),
              description: t('backup.cancelText'),
              okText: t('backup.cancel'),
              danger: true,
            },
            onClick: () => cancelJob(job),
          },
          {
            key: 'download',
            label: t('backup.download'),
            icon: <AppIcon name="download" />,
            variant: 'primary' as const,
            hidden: !job.CanDownload,
            onClick: () => downloadBackup(job.BackupId),
          },
        ]
      : []),
  ];

  return (
    <AppModal
      open={id !== undefined}
      onClose={onClose}
      title={t('backup.jobTitle')}
      subtitle={job?.DatabaseName}
      actions={actions}
    >
      {job ? (
        <JobDetails job={job} />
      ) : query.isError ? (
        messageOf(query.error, t('master.failed'))
      ) : (
        <Skeleton active />
      )}
    </AppModal>
  );
}
