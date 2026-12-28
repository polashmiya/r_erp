import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useStockChange } from '../api';
import { STOCK_CHANGES, viewPath, type StockChangeKind } from '../constants';
import { ChangeForm } from './ChangeForm';

export function ChangeEdit({ kind }: { kind: StockChangeKind }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get('id'));
  const { data, isLoading, error } = useStockChange(id);

  if (data && !data.Header.CanEdit) return <Navigate to={viewPath(kind, id)} replace />;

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
