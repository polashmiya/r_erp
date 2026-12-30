import { Progress } from 'antd';
import { useTranslation } from 'react-i18next';
import { ActionGroup, AppIcon } from '@/shared/ui';
import { isDifferent, isUncounted } from '../calculation';
import type { StockLine } from '../types';

export function CountBar({
  lines,
  onlyDifferent,
  onToggleDifferent,
  onNext,
  onCountRest,
}: {
  lines: StockLine[];
  onlyDifferent: boolean;
  onToggleDifferent: () => void;
  onNext: (itemId: number) => void;
  onCountRest: () => void;
}) {
  const { t } = useTranslation();
  const waiting = lines.filter(isUncounted);
  const different = lines.filter(isDifferent).length;
  const counted = lines.length - waiting.length;

  return (
    <div className="erp-lines__bar">
      <div className="erp-count" role="status">
        <span>
          {t('stockAdjustment.counted', { counted, count: lines.length })}
          {different > 0 && ` · ${t('stockAdjustment.different', { count: different })}`}
        </span>
        <Progress percent={(counted / lines.length) * 100} showInfo={false} size="small" />
      </div>
      <ActionGroup
        size="small"
        actions={[
          {
            key: 'next',
            label: t('stockAdjustment.nextUncounted'),
            icon: <AppIcon name="down" />,
            hidden: !waiting.length,
            onClick: () => onNext(waiting[0]!.ItemId),
          },
          {
            key: 'rest',
            label: t('stockAdjustment.countRest'),
            icon: <AppIcon name="check" />,
            hidden: !waiting.length || !counted,
            onClick: onCountRest,
          },
          {
            key: 'different',
            label: t(onlyDifferent ? 'stockAdjustment.showAll' : 'stockAdjustment.onlyDifferent'),
            icon: <AppIcon name="filter" />,
            hidden: !onlyDifferent && !different,
            onClick: onToggleDifferent,
          },
        ]}
      />
    </div>
  );
}
