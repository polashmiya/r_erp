import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppDrawer, EmptyState, Timeline } from '@/shared/ui';
import { formatDateTime } from '@/shared/utils';
import { useMetalProfileHistory } from '../api';
import type { MetalProfileDto } from '../types';

export function HistoryDrawer({
  open,
  row,
  onClose,
}: {
  open: boolean;
  row?: MetalProfileDto;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const history = useMetalProfileHistory(row?.ProfileId);

  return (
    <AppDrawer
      open={open}
      onClose={onClose}
      title={t('metalProfile.history')}
      subtitle={row && `${row.ProfileCode} · ${row.ProfileName}`}
      loading={history.isPending}
    >
      {history.isError ? (
        <EmptyState title={messageOf(history.error, t('master.failed'))} />
      ) : (
        <Timeline
          items={(history.data ?? []).map((change) => ({
            key: String(change.HistoryId),
            title: t(`metalProfile.action${change.ActionType}`, change.ActionType),
            detail: change.Remarks,
            meta: `${formatDateTime(change.CreatedAt)} · ${change.CreatedByName}`,
          }))}
        />
      )}
    </AppDrawer>
  );
}
