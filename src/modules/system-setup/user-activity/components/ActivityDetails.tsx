import { Table } from 'antd';
import { useTranslation } from 'react-i18next';
import { DescriptionList, DetailSection, StatusTag } from '@/shared/ui';
import { formatDateTime, formatNumber } from '@/shared/utils';
import { activityChanges, type ActivityChange } from '../changes';
import type { ActivityRowDto } from '../types';
import { EventTag } from './EventTag';

export function ActivityDetails({ row }: { row: ActivityRowDto }) {
  const { t } = useTranslation();
  const changes = activityChanges(row.oldValue, row.newValue);

  return (
    <>
      <DescriptionList
        columns={2}
        items={[
          {
            key: 'event',
            label: t('userActivity.colEvent'),
            value: <EventTag event={row.eventType} />,
          },
          {
            key: 'result',
            label: t('userActivity.result'),
            value: (
              <StatusTag tone={row.isSuccess ? 'success' : 'danger'} dot>
                {row.isSuccess ? t('userActivity.succeeded') : t('userActivity.failed')}
              </StatusTag>
            ),
          },
          { key: 'user', label: t('userActivity.colUser'), value: row.userName },
          { key: 'login', label: t('userActivity.loginId'), value: row.userLoginId },
          {
            key: 'time',
            label: t('userActivity.colTime'),
            value: formatDateTime(`${row.activityDate}T${row.activityTime}`),
          },
          {
            key: 'duration',
            label: t('userActivity.duration'),
            value:
              row.durationSeconds === null
                ? null
                : t('userActivity.seconds', { value: formatNumber(row.durationSeconds, 1) }),
          },
          { key: 'module', label: t('userActivity.colModule'), value: row.moduleName },
          { key: 'screen', label: t('userActivity.colScreen'), value: row.screenName },
          { key: 'type', label: t('userActivity.activityType'), value: row.activityType },
          {
            key: 'reference',
            label: t('userActivity.colReference'),
            value: row.referenceNo ?? row.referenceID,
          },
          { key: 'action', label: t('userActivity.colAction'), value: row.actionName, wide: true },
          {
            key: 'description',
            label: t('userActivity.description'),
            value: row.description,
            wide: true,
          },
          ...(row.errorMessage
            ? [
                {
                  key: 'error',
                  label: t('userActivity.error'),
                  value: row.errorMessage,
                  wide: true,
                },
              ]
            : []),
          {
            key: 'device',
            label: t('userActivity.colDevice'),
            value: [row.deviceName, row.deviceType, row.browserName].filter(Boolean).join(' · '),
          },
          { key: 'ip', label: t('userActivity.colIp'), value: row.deviceIPAddress },
        ]}
      />
      {changes.length > 0 && (
        <DetailSection title={t('userActivity.changes')}>
          <Table<ActivityChange>
            size="small"
            rowKey="field"
            pagination={false}
            dataSource={changes}
            columns={[
              {
                key: 'field',
                title: t('userActivity.changedField'),
                dataIndex: 'field',
                render: (field: string) => field || t('userActivity.changedValue'),
              },
              { key: 'before', title: t('userActivity.before'), dataIndex: 'before' },
              { key: 'after', title: t('userActivity.after'), dataIndex: 'after' },
            ]}
          />
        </DetailSection>
      )}
    </>
  );
}
