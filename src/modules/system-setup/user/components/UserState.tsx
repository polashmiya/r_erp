import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { ApiError } from '@/shared/api';
import { PageState } from '@/shared/ui';
import { USER_LOCATION } from '../constants';

export interface UserStateProps {
  loading: boolean;
  missing: boolean;
  error: ApiError | null;
  children: ReactNode;
}

export function UserState({ loading, missing, error, children }: UserStateProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <PageState
      loading={loading}
      missing={missing}
      missingTitle={t('user.notFound')}
      missingDescription={error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('user.backToList'),
          onClick: () => void navigate(USER_LOCATION),
        },
      ]}
    >
      {children}
    </PageState>
  );
}
