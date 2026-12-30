import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useBom, useBomSettings } from '../api';
import { BomForm } from '../components/BomForm';
import { BOM_LOCATION, bomViewPath, TARGET_TYPES } from '../constants';

function BomFormPage({ param }: { param: 'id' | 'copyFrom' }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const settings = useBomSettings();
  const bom = useBom(Number(params.get(param)));
  const isEdit = param === 'id';
  const isNew = !isEdit && !params.has(param);
  const error = settings.error ?? bom.error;

  if (isEdit && bom.data && !bom.data.Actions.CanEdit)
    return <Navigate to={bomViewPath(bom.data.BomId)} replace />;

  return (
    <PageState
      loading={settings.isLoading || bom.isLoading}
      missing={!settings.data || (!isNew && !bom.data)}
      missingTitle={t('bom.notFound')}
      missingDescription={error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(BOM_LOCATION),
        },
      ]}
    >
      <BomForm
        key={bom.data?.BomId}
        saved={bom.data}
        isEdit={isEdit}
        targetTypes={TARGET_TYPES.filter(
          (type) =>
            type !== 'Design' ||
            settings.data?.DesignEnabled ||
            bom.data?.Target.TargetType === type,
        )}
      />
    </PageState>
  );
}

export const BomCreatePage = () => <BomFormPage param="copyFrom" />;
export const BomEditPage = () => <BomFormPage param="id" />;
