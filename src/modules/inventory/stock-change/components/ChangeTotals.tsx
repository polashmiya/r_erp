import { useTranslation } from 'react-i18next';
import { DocumentTotals } from '@/kits/documents';
import type { StockChangeKind } from '../constants';
import { totalRows, type ChangeSums } from '../totals';

export function ChangeTotals({ kind, sums }: { kind: StockChangeKind; sums: ChangeSums }) {
  const { t } = useTranslation();
  return (
    <DocumentTotals
      rows={totalRows(t, kind, sums).map(([label, value], index, all) => ({
        label,
        value,
        strong: index === all.length - 1,
      }))}
    />
  );
}
