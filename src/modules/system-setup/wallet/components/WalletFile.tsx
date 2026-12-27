import { App, Button } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppIcon, FileItem, useConfirm } from '@/shared/ui';
import { saveBlob } from '@/shared/utils';
import { useRemoveWalletFile, useWalletFile } from '../api';

export function WalletFile({
  walletId,
  name,
  editable = false,
}: {
  walletId: number;
  name: string;
  editable?: boolean;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const confirm = useConfirm();
  const loadFile = useWalletFile();
  const remove = useRemoveWalletFile();

  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const removeFile = async () => {
    const sure = await confirm({
      title: t('master.deleteTitle', { name }),
      description: t('master.deleteText'),
      okText: t('master.delete'),
      danger: true,
    });
    if (sure) await run(() => remove.mutateAsync(walletId));
  };

  return (
    <FileItem
      file={{ uid: name, name }}
      extra={
        <Button
          type="text"
          size="small"
          icon={<AppIcon name="download" />}
          aria-label={t('attachments.download', { name })}
          onClick={() => void run(async () => saveBlob(name, await loadFile(walletId)))}
        />
      }
      onRemove={editable ? () => void removeFile() : undefined}
    />
  );
}
