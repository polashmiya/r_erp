import { useTranslation } from 'react-i18next';
import {
  ActivityList,
  AppIcon,
  BarList,
  chartShade,
  SectionCard,
  SegmentBar,
  type StatTint,
} from '@/shared/ui';
import { formatMoneyCompact, formatNumber } from '@/shared/utils';
import { ACTIVITIES, AGE_BANDS, APPROVALS, LOW_STOCK, PAYABLE, RECEIVABLE, STOCK } from '../sample';

const STOCK_COLORS = {
  healthy: 'var(--erp-tone-success-dot)',
  low: 'var(--erp-tone-warning-dot)',
  out: 'var(--erp-tone-danger-dot)',
  over: 'var(--erp-tone-info-dot)',
  expiring: 'var(--erp-tone-violet-dot)',
};
const STOCK_KEYS = Object.keys(STOCK_COLORS) as (keyof typeof STOCK)[];
const AGE_SHADES = [38, 58, 78, 100];

const APPROVAL_LOOK = {
  journal: { icon: 'book', tint: 'blue' },
  purchaseReturn: { icon: 'undo', tint: 'amber' },
  dispose: { icon: 'delete', tint: 'slate' },
  adjustment: { icon: 'sliders', tint: 'violet' },
} as const;

const ACTIVITY_LOOK = {
  sale: { icon: 'cart', tint: 'green' },
  receive: { icon: 'truck', tint: 'blue' },
  payment: { icon: 'wallet', tint: 'violet' },
  return: { icon: 'undo', tint: 'amber' },
} as const satisfies Record<string, { icon: string; tint: StatTint }>;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export function StockHealth() {
  const { t } = useTranslation();

  return (
    <SectionCard
      className="dash-4"
      title={t('dashboard.stock')}
      subtitle={t('dashboard.stockText', { total: formatNumber(sum(Object.values(STOCK))) })}
    >
      <SegmentBar
        label={t('dashboard.stock')}
        items={STOCK_KEYS.map((key) => ({
          key,
          label: t(`dashboard.stock_${key}`),
          value: STOCK[key],
          text: formatNumber(STOCK[key]),
          color: STOCK_COLORS[key],
        }))}
      />
    </SectionCard>
  );
}

export function LowStock() {
  const { t } = useTranslation();

  return (
    <SectionCard
      className="dash-4"
      title={t('dashboard.lowStock')}
      subtitle={t('dashboard.lowStockText')}
    >
      <BarList
        items={LOW_STOCK.map(({ name, left, reorder }) => ({
          key: name,
          label: name,
          value: t('dashboard.leftOf', { left, reorder }),
          percent: (left / reorder) * 100,
          isDanger: true,
        }))}
      />
    </SectionCard>
  );
}

export function Dues() {
  const { t } = useTranslation();
  const bars = [
    { key: 'receivable', values: RECEIVABLE },
    { key: 'payable', values: PAYABLE },
  ];

  return (
    <SectionCard className="dash-4" title={t('dashboard.dues')} subtitle={t('dashboard.duesText')}>
      <div className="dash-dues">
        {bars.map(({ key, values }) => (
          <div key={key}>
            <div className="dash-dues__head">
              {t(`dashboard.${key}`)}
              <strong>{formatMoneyCompact(sum(values))}</strong>
            </div>
            <SegmentBar
              label={t(`dashboard.${key}`)}
              isCompact
              items={values.map((value, index) => ({
                key: AGE_BANDS[index] ?? '',
                label: t('dashboard.days', { band: AGE_BANDS[index] }),
                value,
                text: formatMoneyCompact(value),
                color: chartShade(AGE_SHADES[index] ?? 100),
              }))}
            />
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export function Approvals() {
  const { t } = useTranslation();

  return (
    <SectionCard
      className="dash-6"
      title={t('dashboard.approvals')}
      subtitle={t('dashboard.approvalsText', {
        count: sum(APPROVALS.map(({ count }) => count)),
      })}
    >
      <ActivityList
        items={APPROVALS.map(({ key, count, amount, days }) => ({
          key,
          icon: <AppIcon name={APPROVAL_LOOK[key].icon} />,
          tint: APPROVAL_LOOK[key].tint,
          text: t(`dashboard.approval_${key}`, { count }),
          meta: t('dashboard.oldest', { amount: formatMoneyCompact(amount), count: days }),
        }))}
      />
    </SectionCard>
  );
}

export function LatestActivity() {
  const { t } = useTranslation();

  return (
    <SectionCard className="dash-6" title={t('dashboard.activity')}>
      <ActivityList
        items={ACTIVITIES.map(({ key, code, actor, amount, minutes }) => ({
          key,
          icon: <AppIcon name={ACTIVITY_LOOK[key].icon} />,
          tint: ACTIVITY_LOOK[key].tint,
          text: t(`dashboard.activity_${key}`, { actor, code }),
          meta: t('dashboard.minutesAgo', { amount: formatMoneyCompact(amount), minutes }),
        }))}
      />
    </SectionCard>
  );
}
