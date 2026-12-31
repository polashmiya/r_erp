import { Progress } from 'antd';
import { useTranslation } from 'react-i18next';
import { Sparkline } from '@/shared/ui';
import { formatDelta, formatMoney, formatMoneyCompact, formatPercent } from '@/shared/utils';
import { changeOf } from '../change';
import type { Period, Sample } from '../sample';

const SPARK = { width: 320, height: 56 };
const RING = 92;

export function SalesHero({ data, period }: { data: Sample; period: Period }) {
  const { t } = useTranslation();
  const reached = (data.sales / data.target) * 100;

  return (
    <section className="erp-card dash-hero">
      <div className="dash-hero__top">
        <div>
          <span className="dash-hero__label">{t('dashboard.netSales')}</span>
          <strong className="dash-hero__value">{formatMoneyCompact(data.sales)}</strong>
          <span className="dash-hero__exact">{formatMoney(data.sales)}</span>
        </div>
        <Progress
          type="circle"
          size={RING}
          percent={Math.min(100, reached)}
          strokeColor="var(--erp-on-brand-highlight)"
          railColor="var(--erp-on-brand-fill)"
          format={() => (
            <span className="dash-hero__ring">
              {formatPercent(reached, 0)}
              <small>{t('dashboard.ofTarget')}</small>
            </span>
          )}
        />
      </div>
      <div className="dash-hero__facts">
        <span className="dash-hero__chip">{formatDelta(changeOf(data.sales, data.past))}</span>
        {t(`dashboard.past_${period}`, { amount: formatMoneyCompact(data.past) })}
      </div>
      <Sparkline {...SPARK} values={data.trend.now} color="var(--erp-on-brand-highlight)" />
      <div className="dash-hero__target">
        {t('dashboard.targetIs', { amount: formatMoneyCompact(data.target) })}
        <span>
          {t('dashboard.targetLeft', {
            amount: formatMoneyCompact(Math.max(0, data.target - data.sales)),
          })}
        </span>
      </div>
    </section>
  );
}
