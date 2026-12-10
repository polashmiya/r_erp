import { useTranslation } from 'react-i18next';
import type { StatusView } from '@/kits/master-data';
import { AppIcon, StatGrid } from '@/shared/ui';
import { formatNumber } from '@/shared/utils';
import type { UomDto } from '../types';

function mostUsedUom(rows: UomDto[]) {
  return rows.reduce<UomDto | undefined>(
    (best, row) => (row.ItemCount > (best?.ItemCount ?? 0) ? row : best),
    undefined,
  );
}

export function UomStats({ rows, onView }: { rows: UomDto[]; onView: (view: StatusView) => void }) {
  const { t } = useTranslation();
  const top = mostUsedUom(rows);

  return (
    <StatGrid
      items={[
        {
          key: 'total',
          icon: <AppIcon name="box" />,
          label: t('uom.statTotal'),
          value: formatNumber(rows.length),
          onClick: () => onView('all'),
        },
        {
          key: 'most-used',
          icon: <AppIcon name="bar-chart" />,
          tint: 'green',
          label: t('uom.statMostUsed'),
          value: top?.UomName ?? t('uom.none'),
          caption: top
            ? t('uom.mostUsedCaption', {
                code: top.UomCode,
                count: top.ItemCount,
                items: formatNumber(top.ItemCount),
              })
            : t('uom.noUsage'),
        },
        {
          key: 'inactive',
          icon: <AppIcon name="stop" />,
          tint: 'amber',
          label: t('uom.statInactive'),
          value: formatNumber(rows.filter((row) => !row.IsActive).length),
          onClick: () => onView('inactive'),
        },
      ]}
    />
  );
}
