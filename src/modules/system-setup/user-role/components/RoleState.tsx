import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { ApiError } from '@/shared/api';
import { PageState } from '@/shared/ui';
import { USER_ROLE_LOCATION } from '../constants';

export interface RoleStateProps {
  loading: boolean;
  error: ApiError | null;
  children: ReactNode;
}

export function RoleState({ loading, error, children }: RoleStateProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <PageState
      loading={loading}
      missing={!!error}
      missingTitle={t('userRole.loadFailed')}
      missingDescription={error?.message}
      missingActions={[
        {
          key: 'back',
          label: t('userRole.backToList'),
          onClick: () => void navigate(USER_ROLE_LOCATION),
        },
      ]}
    >
      {children}
    </PageState>
  );
}
