import { App, Button } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAttempt } from '@/kits/documents';
import { AppIcon } from '@/shared/ui';
import { useFetchLastReceive } from '../api';
import type { ReceiveLine } from '../types';

export function CopyLastButton({
  supplierId,
  disabled,
  onCopy,
}: {
  supplierId?: number;
  disabled: boolean;
  onCopy: (lines: ReceiveLine[]) => void;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const attempt = useAttempt();
  const fetchLast = useFetchLastReceive();
  const [loading, setLoading] = useState(false);

  const copy = () =>
    attempt(async () => {
      if (!supplierId) return;
      setLoading(true);
      try {
        const lines = await fetchLast(supplierId);
        if (lines.length) onCopy(lines);
        else void message.info(t('purchaseReceive.noLastReceive'));
      } finally {
        setLoading(false);
      }
    });

  return (
    <Button
      icon={<AppIcon name="copy" />}
      disabled={disabled || !supplierId}
      loading={loading}
      onClick={() => void copy()}
    >
      {t('purchaseReceive.copyLast')}
    </Button>
  );
}
