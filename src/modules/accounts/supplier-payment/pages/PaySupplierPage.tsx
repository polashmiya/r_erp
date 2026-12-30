import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState, SearchInput } from '@/shared/ui';
import { useSupplierDues } from '../api';
import { spreadAmount } from '../calculation';
import { PaymentForm } from '../components/PaymentForm';
import { SpreadAmount } from '../components/SpreadAmount';
import { SUPPLIER_PAYMENT } from '../constants';

export function PaySupplierPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [term, setTerm] = useState('');
  const { data, isLoading, error } = useSupplierDues(Number(params.get('supplierId')));
  const wanted = term.trim().toLowerCase();

  return (
    <PageState
      loading={isLoading}
      missing={!data?.row.length}
      missingTitle={t(error ? 'master.loadFailed' : 'supplierPayment.nothingDue')}
      missingDescription={error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(SUPPLIER_PAYMENT),
        },
      ]}
    >
      {data && (
        <PaymentForm
          dues={data}
          grns={data.row.filter((grn) => grn.purchaseReceiveCode.toLowerCase().includes(wanted))}
          filtersOf={(apply) => (
            <div className="erp-lines__tools">
              <SearchInput
                label={t('supplierPayment.searchGrn')}
                placeholder={t('supplierPayment.searchGrn')}
                value={term}
                onChange={setTerm}
              />
              <SpreadAmount
                onSpread={(amount) => {
                  const { lines, left } = spreadAmount(data.row, amount);
                  apply(lines, left);
                }}
              />
            </div>
          )}
        />
      )}
    </PageState>
  );
}
