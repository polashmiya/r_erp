import { useTranslation } from 'react-i18next';
import { useSupplierFilter } from '@/kits/documents';
import { useStagedFilters } from '@/shared/hooks';
import { FilterBar, usePendingText, type FilterDef } from '@/shared/ui';
import { usePayableGrns } from '../api';
import { PaymentForm } from '../components/PaymentForm';

const NO_FILTERS: Record<'supplierId' | 'fromDate' | 'toDate', string | null> = {
  supplierId: null,
  fromDate: null,
  toDate: null,
};

export function PayGrnsPage() {
  const { t } = useTranslation();
  const { state, applied } = useStagedFilters(NO_FILTERS);
  const { supplierId, ...dates } = applied.filters;
  const grns = usePayableGrns({
    supplierId: Number(supplierId) || undefined,
    GRN: applied.search.trim(),
    ...dates,
  });
  const filters: FilterDef<typeof NO_FILTERS>[] = [
    { key: 'supplierId', label: t('document.supplier'), useOptions: useSupplierFilter },
    {
      key: 'fromDate',
      toKey: 'toDate',
      type: 'dateRange',
      label: t('supplierPayment.received'),
    },
  ];

  return (
    <PaymentForm
      grns={grns.data}
      loading={grns.isLoading}
      stale={grns.isPlaceholderData}
      pending={!!usePendingText(state, filters)}
      error={grns.error?.message}
      filtersOf={() => (
        <FilterBar
          state={state}
          filters={filters}
          search={{
            label: t('supplierPayment.searchGrn'),
            placeholder: t('supplierPayment.searchGrn'),
          }}
          loading={grns.isFetching}
        />
      )}
    />
  );
}
