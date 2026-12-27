import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { PageState } from '@/shared/ui';
import { useMetalProfile, useMetalProfileLookups } from '../api';
import { MetalProfileForm } from '../components/MetalProfileForm';
import { METAL_PROFILE_LOCATION } from '../constants';

export function MetalProfileEditPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const row = useMetalProfile(Number(params.get('id')));
  const lookups = useMetalProfileLookups();

  return (
    <PageState
      loading={row.isPending || lookups.isPending}
      missing={!row.data || !lookups.data}
      missingTitle={t('metalProfile.notFound')}
      missingDescription={(row.error ?? lookups.error)?.message}
      missingActions={[
        {
          key: 'back',
          label: t('metalProfile.backToList'),
          onClick: () => void navigate(METAL_PROFILE_LOCATION),
        },
      ]}
    >
      {row.data && lookups.data && (
        <MetalProfileForm
          key={row.data.ProfileId}
          lookups={lookups.data}
          startType={row.data}
          row={row.data}
        />
      )}
    </PageState>
  );
}
