import { useTranslation } from 'react-i18next';
import {
  ChartCard,
  chartColors,
  chartHue,
  chartShade,
  ColumnChart,
  SectionCard,
  SegmentBar,
  TrendChart,
} from '@/shared/ui';
import { formatMoneyCompact } from '@/shared/utils';
import { monthsOf, type Period, type Sample } from '../sample';

const CHANNEL_SHADES = [100, 66, 38];

const moneyRows = (labels: string[], ...columns: number[][]) =>
  labels.map((label, index) => [
    label,
    ...columns.map((values) => formatMoneyCompact(Math.round(values[index] ?? 0))),
  ]);

const money = (value: number) => formatMoneyCompact(Math.round(value));

export function SalesTrend({ data, period }: { data: Sample; period: Period }) {
  const { t } = useTranslation();
  const { labels, now, past } = data.trend;
  const names = [t('dashboard.thisPeriod'), t('dashboard.lastPeriod')] as const;

  return (
    <ChartCard
      className="dash-8"
      title={t('dashboard.trend')}
      subtitle={t(`dashboard.range_${period}`)}
      legend={[
        { name: names[0], color: chartColors.main, isLine: true },
        { name: names[1], color: chartColors.past, isLine: true },
      ]}
      head={[t('dashboard.time'), ...names]}
      rows={moneyRows(labels, now, past)}
    >
      <TrendChart
        label={t('dashboard.trend')}
        labels={labels}
        current={{ name: names[0], values: now }}
        previous={{ name: names[1], values: past }}
        format={money}
      />
    </ChartCard>
  );
}

export function PaymentMethods({ data }: { data: Sample }) {
  const { t } = useTranslation();

  return (
    <SectionCard className="dash-4" title={t('dashboard.payments')}>
      <SegmentBar
        label={t('dashboard.payments')}
        items={data.payments.map(({ name, value }, index) => ({
          key: name,
          label: name,
          value,
          text: money(value),
          color: chartHue(index + 1),
        }))}
      />
      <h3 className="dash-subtitle">{t('dashboard.channels')}</h3>
      <SegmentBar
        label={t('dashboard.channels')}
        isCompact
        items={data.channels.map(({ key, value }, index) => ({
          key,
          label: t(`dashboard.channel_${key}`),
          value,
          text: money(value),
          color: chartShade(CHANNEL_SHADES[index] ?? 100),
        }))}
      />
    </SectionCard>
  );
}

export function SalesAndPurchases() {
  const { t } = useTranslation();
  const { labels, sales, purchases } = monthsOf();
  const series = [
    { name: t('dashboard.sales'), values: sales, color: chartHue(1) },
    { name: t('dashboard.purchases'), values: purchases, color: chartHue(2) },
  ];

  return (
    <ChartCard
      className="dash-6"
      title={t('dashboard.salesPurchases')}
      subtitle={t('dashboard.range_year')}
      legend={series}
      head={[t('dashboard.month'), ...series.map(({ name }) => name)]}
      rows={moneyRows(labels, sales, purchases)}
    >
      <ColumnChart
        label={t('dashboard.salesPurchases')}
        labels={labels}
        series={series}
        format={money}
      />
    </ChartCard>
  );
}

export function CashFlow({ data, period }: { data: Sample; period: Period }) {
  const { t } = useTranslation();
  const { labels } = data.trend;
  const { in: cashIn, out, net } = data.cash;
  const series = [
    { name: t('dashboard.cashIn'), values: cashIn, color: chartHue(3) },
    { name: t('dashboard.cashOut'), values: out, color: chartHue(2), isDown: true },
  ];
  const line = { name: t('dashboard.cashNet'), values: net };

  return (
    <ChartCard
      className="dash-6"
      title={t('dashboard.cashFlow')}
      subtitle={t(`dashboard.range_${period}`)}
      legend={[...series, { name: line.name, color: chartColors.ink, isLine: true }]}
      head={[t('dashboard.time'), ...series.map(({ name }) => name), line.name]}
      rows={moneyRows(labels, cashIn, out, net)}
    >
      <ColumnChart
        label={t('dashboard.cashFlow')}
        labels={labels}
        series={series}
        line={line}
        format={money}
      />
    </ChartCard>
  );
}
