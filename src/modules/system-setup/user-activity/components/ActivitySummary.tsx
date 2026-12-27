import { useTranslation } from 'react-i18next';
import { BarList, DetailSection } from '@/shared/ui';
import { formatNumber } from '@/shared/utils';
import type { ActivityCountDto, ActivityReportDto } from '../types';

function Bars({ title, rows }: { title: string; rows: ActivityCountDto[] }) {
  const highest = Math.max(...rows.map((row) => row.value), 1);
  if (rows.length === 0) return null;

  return (
    <DetailSection title={title}>
      <BarList
        items={rows.map((row) => ({
          key: row.label,
          label: row.label,
          value: formatNumber(row.value),
          percent: (row.value / highest) * 100,
        }))}
      />
    </DetailSection>
  );
}

export function ActivitySummary({ report }: { report: ActivityReportDto }) {
  const { t } = useTranslation();

  return (
    <>
      <Bars
        title={t('userActivity.byUser')}
        rows={report.userWise.map((row) => ({ label: row.userName, value: row.totalCount }))}
      />
      <Bars
        title={t('userActivity.byEvent')}
        rows={report.eventWise.map((row) => ({
          label: t(`userActivity.event.${row.label}`, { defaultValue: row.label }),
          value: row.value,
        }))}
      />
      <Bars title={t('userActivity.byScreen')} rows={report.screenWise} />
      <Bars title={t('userActivity.byReport')} rows={report.reportWise} />
    </>
  );
}
