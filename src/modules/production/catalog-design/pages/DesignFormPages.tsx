import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useDesign } from '../api';
import { DesignForm } from '../components/DesignForm';
import { CATALOG_DESIGN_LOCATION } from '../constants';

function DesignFormPage({ param }: { param: 'id' | 'copyFrom' }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const design = useDesign(Number(params.get(param)));
  const isNew = param === 'copyFrom' && !params.has(param);

  return (
    <PageState
      loading={design.isLoading}
      missing={!isNew && !design.data}
      missingTitle={t('catalogDesign.notFound')}
      missingDescription={design.error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('common.backToList'),
          onClick: () => void navigate(CATALOG_DESIGN_LOCATION),
        },
      ]}
    >
      <DesignForm key={design.data?.DesignId} saved={design.data} isEdit={param === 'id'} />
    </PageState>
  );
}

export const DesignCreatePage = () => <DesignFormPage param="copyFrom" />;
export const DesignEditPage = () => <DesignFormPage param="id" />;
