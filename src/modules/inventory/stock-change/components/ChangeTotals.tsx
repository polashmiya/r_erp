import { useTranslation } from 'react-i18next';
import { DocumentTotals } from '@/kits/documents';
import { totalRows, type ChangeSums } from '../totals';

export function ChangeTotals({ sums }: { sums: ChangeSums }) {
  const { t } = useTranslation();
  return (
    <DocumentTotals
      rows={totalRows(t, sums).map(([label, value], index, all) => ({
        label,
        value,
        strong: index === all.length - 1,
      }))}
    />
  );
}
