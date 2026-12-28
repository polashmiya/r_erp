import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SupplierSelect } from '@/kits/documents';
import { useDebouncedValue } from '@/shared/hooks';
import { DateRangeFilter, SearchInput } from '@/shared/ui';
import { usePayableGrns } from '../api';
import { PaymentForm } from '../components/PaymentForm';

export function PayGrnsPage() {
  const { t } = useTranslation();
  const [supplierId, setSupplierId] = useState<number>();
  const [term, setTerm] = useState('');
  const [dates, setDates] = useState<[from: string | null, to: string | null]>([null, null]);
  const grns = usePayableGrns({
    supplierId,
    GRN: useDebouncedValue(term.trim()),
    fromDate: dates[0],
    toDate: dates[1],
  });

  return (
    <PaymentForm
      grns={grns.data}
      loading={grns.isLoading}
      stale={grns.isPlaceholderData}
      error={grns.error?.message}
      filtersOf={() => (
        <>
          <SupplierSelect
            aria-label={t('document.supplier')}
            value={supplierId}
            onChange={setSupplierId}
          />
          <DateRangeFilter
            label={t('supplierPayment.received')}
            from={dates[0]}
            to={dates[1]}
            onChange={(from, to) => setDates([from, to])}
          />
          <SearchInput
            label={t('supplierPayment.searchGrn')}
            placeholder={t('supplierPayment.searchGrn')}
            value={term}
            onChange={setTerm}
          />
        </>
      )}
    />
  );
}
