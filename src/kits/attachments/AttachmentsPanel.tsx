import { App, Button, Spin, type UploadFile } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { AppIcon, Dropzone, EmptyState, FileItem, useConfirm } from '@/shared/ui';
import { saveBlob } from '@/shared/utils';
import type { AttachmentDto, AttachmentsApi } from './api';
import { ATTACHMENT_ACCEPT } from './constants';
import { filesOf } from './files';

export interface AttachmentsPanelProps {
  api: AttachmentsApi;
  ownerId: number;
  editable?: boolean;
}

const toUploadFile = (row: AttachmentDto): UploadFile => ({
  uid: String(row.AttachmentId),
  name: row.FileName,
  size: row.FileSizeBytes,
});

export function AttachmentsPanel({ api, ownerId, editable = false }: AttachmentsPanelProps) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const confirm = useConfirm();
  const { data = [], isPending } = api.useList(ownerId);
  const upload = api.useUpload();
  const remove = api.useRemove();
  const loadFile = api.useFile();

  const run = async (action: () => Promise<unknown>, done?: string) => {
    try {
      await action();
      if (done) void message.success(done);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
    }
  };

  const add = (picked: UploadFile[]) => {
    const files = filesOf(picked);
    if (files.length)
      void run(() => upload.mutateAsync({ ownerId, files }), t('attachments.uploaded'));
  };

  const removeRow = async (row: AttachmentDto) => {
    const sure = await confirm({
      title: t('master.deleteTitle', { name: row.FileName }),
      description: t('master.deleteText'),
      okText: t('master.delete'),
      danger: true,
    });
    if (sure) await run(() => remove.mutateAsync(row.AttachmentId), t('attachments.removed'));
  };

  const download = (row: AttachmentDto) =>
    run(async () => saveBlob(row.FileName, await loadFile(row.AttachmentId)));

  return (
    <Spin spinning={isPending || upload.isPending || remove.isPending}>
      <div className="erp-stack">
        {editable && (
          <Dropzone
            value={[]}
            onChange={add}
            accept={ATTACHMENT_ACCEPT}
            hint={t('attachments.hint')}
          />
        )}
        {data.map((row) => (
          <FileItem
            key={row.AttachmentId}
            file={toUploadFile(row)}
            extra={
              <Button
                type="text"
                size="small"
                icon={<AppIcon name="download" />}
                aria-label={t('attachments.download', { name: row.FileName })}
                onClick={() => void download(row)}
              />
            }
            onRemove={editable ? () => void removeRow(row) : undefined}
          />
        ))}
        {!editable && !isPending && data.length === 0 && (
          <EmptyState title={t('attachments.empty')} />
        )}
      </div>
    </Spin>
  );
}
