import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useStockChange } from '../api';
import { kindOf, STOCK_CHANGES, viewPath, type StockChangeKind } from '../constants';
import { ChangeForm } from './ChangeForm';

export function ChangeEdit({ kind }: { kind: StockChangeKind }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const { data, isLoading, error } = useStockChange(id);

  const savedKind = kindOf(data?.Header.AdjustmentTypeId ?? 0);

  if (data && (!data.Header.CanEdit || savedKind !== kind))
    return <Navigate to={viewPath(savedKind, id)} replace />;

  return (
    <PageState
      loading={isLoading}
      missing={!data}
      missingTitle={t('stockChange.notFound')}
      missingDescription={error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(STOCK_CHANGES[kind].list),
        },
      ]}
    >
      {data && <ChangeForm key={id} kind={kind} details={data} />}
    </PageState>
  );
}
