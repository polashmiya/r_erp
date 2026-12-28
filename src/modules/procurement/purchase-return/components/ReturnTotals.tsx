import { useTranslation } from 'react-i18next';
import { DocumentTotals, type VatMode } from '@/kits/documents';
import type { ReturnAmounts } from '../calculation';
import { totalRows } from '../totals';

export function ReturnTotals({ totals, vatMode }: { totals: ReturnAmounts; vatMode: VatMode }) {
  const { t } = useTranslation();
  return (
    <DocumentTotals
      rows={totalRows(t, totals, vatMode).map(([label, value], index, all) => ({
        label,
        value,
        strong: index === all.length - 1,
      }))}
    />
  );
}
