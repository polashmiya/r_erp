import { Table } from 'antd';
import { useTranslation } from 'react-i18next';
import {
  BarList,
  ChartCard,
  Heatmap,
  ProgressBar,
  SectionCard,
  Sparkline,
  TitleCell,
} from '@/shared/ui';
import { formatMoneyCompact, formatNumber, formatPercent } from '@/shared/utils';
import { dayNames, HEAT, HOUR_NAMES, type Sample } from '../sample';
import { Change } from './Change';

export function BusyHours() {
  const { t } = useTranslation();
  const days = dayNames();

  return (
    <ChartCard
      className="dash-7"
      title={t('dashboard.busyHours')}
      subtitle={t('dashboard.busyHoursText')}
      head={[t('dashboard.day'), ...HOUR_NAMES]}
      rows={days.map((day, index) => [day, ...(HEAT[index] ?? []).map(String)])}
    >
      <Heatmap
        name={t('dashboard.kpi_invoices')}
        rows={days}
        columns={HOUR_NAMES}
        values={HEAT}
        less={t('dashboard.quiet')}
        more={t('dashboard.busy')}
      />
    </ChartCard>
  );
}

export function Categories({ data }: { data: Sample }) {
  const { t } = useTranslation();
  const top = Math.max(...data.categories.map(({ share }) => share));

  return (
    <SectionCard className="dash-5" title={t('dashboard.categories')}>
      <BarList
        items={data.categories.map(({ name, share, value }) => ({
          key: name,
          label: name,
          value: `${formatMoneyCompact(Math.round(value))} · ${formatPercent(share, 0)}`,
          percent: (share / top) * 100,
        }))}
      />
    </SectionCard>
  );
}

export function Branches({ data }: { data: Sample }) {
  const { t } = useTranslation();

  return (
    <SectionCard className="dash-5" title={t('dashboard.branches')}>
      <div className="dash-branches">
        {data.branches.map(({ name, now, past, target, trend }) => {
          const reached = (now / target) * 100;
          return (
            <div key={name}>
              <div className="dash-branch">
                <TitleCell
                  title={name}
                  subtitle={t('dashboard.reached', {
                    percent: formatPercent(reached, 0),
                    target: formatMoneyCompact(Math.round(target)),
                  })}
                />
                <Sparkline values={trend} />
                <span className="dash-branch__sum">
                  <strong>{formatMoneyCompact(Math.round(now))}</strong>
                  <Change now={now} past={past} />
                </span>
              </div>
              <ProgressBar percent={reached} label={name} />
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

export function TopItems({ data }: { data: Sample }) {
  const { t } = useTranslation();

  return (
    <SectionCard className="dash-7" title={t('dashboard.topItems')} padding="none">
      <Table<Sample['items'][number]>
        size="small"
        rowKey="name"
        pagination={false}
        dataSource={data.items}
        columns={[
          {
            key: 'item',
            title: t('dashboard.item'),
            render: (_value, { name, category }) => <TitleCell title={name} subtitle={category} />,
          },
          {
            key: 'trend',
            title: t('dashboard.trendShort'),
            responsive: ['md'],
            render: (_value, { trend }) => <Sparkline values={trend} />,
          },
          {
            key: 'quantity',
            title: t('dashboard.quantity'),
            align: 'end',
            render: (_value, { quantity }) => formatNumber(quantity),
          },
          {
            key: 'sales',
            title: t('dashboard.sales'),
            align: 'end',
            render: (_value, { value }) => <strong>{formatMoneyCompact(Math.round(value))}</strong>,
          },
        ]}
      />
    </SectionCard>
  );
}
