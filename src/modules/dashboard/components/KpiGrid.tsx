import { useTranslation } from 'react-i18next';
import { AppIcon, StatCard, type StatTint } from '@/shared/ui';
import { formatDelta, formatMoneyCompact, formatNumber } from '@/shared/utils';
import { changeOf, changeTone } from '../change';
import type { Sample } from '../sample';

type KpiKey = keyof Sample['kpis'];
type IconName = Parameters<typeof AppIcon>[0]['name'];

interface Kpi {
  key: KpiKey;
  icon: IconName;
  tint: StatTint;
  isMoney?: boolean;
  isCost?: boolean;
}

const KPIS: Kpi[] = [
  { key: 'profit', icon: 'percent', tint: 'green', isMoney: true },
  { key: 'invoices', icon: 'invoice', tint: 'blue' },
  { key: 'bill', icon: 'cart', tint: 'violet', isMoney: true },
  { key: 'items', icon: 'box', tint: 'primary' },
  { key: 'customers', icon: 'team', tint: 'amber' },
  { key: 'returns', icon: 'undo', tint: 'slate', isMoney: true, isCost: true },
];

export function KpiGrid({ kpis }: { kpis: Sample['kpis'] }) {
  const { t } = useTranslation();

  return (
    <div className="dash-kpis">
      {KPIS.map(({ key, icon, tint, isMoney, isCost }) => {
        const { now, past, trend } = kpis[key];
        const format = isMoney ? formatMoneyCompact : formatNumber;
        const change = changeOf(now, past);
        return (
          <StatCard
            key={key}
            icon={<AppIcon name={icon} />}
            tint={tint}
            label={t(`dashboard.kpi_${key}`)}
            value={format(Math.round(now))}
            caption={t('dashboard.before', { value: format(Math.round(past)) })}
            delta={{ text: formatDelta(change), tone: changeTone(change, isCost) }}
            trend={trend}
          />
        );
      })}
    </div>
  );
}
