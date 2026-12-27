import { App } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useUndoMessage } from '@/shared/ui';
import type { MasterRecord } from './client-list';
import type { ListApi } from './crud-api';
import { messageOf } from './message';

export function useRowStatus<Row>(api: ListApi<Row>, record: MasterRecord<Row>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const showUndo = useUndoMessage();
  const setStatus = api.useSetStatus();
  const [pending, setPending] = useState<Record<number, boolean>>({});

  const isActive = (row: Row) => pending[record.id(row)] ?? record.isActive(row);

  const changeStatus = async (row: Row, next: boolean, undoable = true) => {
    const id = record.id(row);
    if (id in pending) return;
    setPending((current) => ({ ...current, [id]: next }));
    try {
      await setStatus.mutateAsync({ row, isActive: next });
      const text = t(next ? 'master.activated' : 'master.deactivated', { name: record.name(row) });
      if (undoable) showUndo(text, () => void changeStatus(row, !next, false));
      else void message.success(text);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    } finally {
      setPending(({ [id]: _, ...rest }) => rest);
    }
  };

  return { isActive, changeStatus };
}
