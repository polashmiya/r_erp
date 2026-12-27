import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useMetalProfileLookups } from '../api';
import { MetalProfileForm } from '../components/MetalProfileForm';

export function MetalProfileCreatePage() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const lookups = useMetalProfileLookups();
  const types = lookups.data?.MetalTypes ?? [];
  const startType =
    types.find((type) => type.MetalTypeId === Number(params.get('metalTypeId'))) ?? types[0];

  return (
    <PageState
      loading={lookups.isPending}
      missing={!startType}
      missingTitle={t('metalProfile.noTypes')}
      missingDescription={lookups.error?.message}
    >
      {lookups.data && startType && (
        <MetalProfileForm lookups={lookups.data} startType={startType} />
      )}
    </PageState>
  );
}
