import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { DetailsTab } from '@/shared/ui';
import { formatDateTime } from '@/shared/utils';
import type { DetailRow } from './components/DetailsCard';
import type { SupplierDto } from './types';

type AuditedRow = Pick<
  SupplierDto,
  'CreatedAt' | 'CreatedByName' | 'ModifiedAt' | 'ModifiedByName'
>;

export const detailsTab = (label: string, ...cards: ReactNode[]): DetailsTab => ({
  key: label,
  label,
  sections: cards.map((content, index) => ({ key: String(index), content })),
});

export function useAuditRows() {
  const { t } = useTranslation();
  return (row: AuditedRow): DetailRow[] => [
    [t('party.createdAt'), formatDateTime(row.CreatedAt)],
    [t('party.createdBy'), row.CreatedByName],
    [t('party.modifiedAt'), formatDateTime(row.ModifiedAt)],
    [t('party.modifiedBy'), row.ModifiedByName],
  ];
}
