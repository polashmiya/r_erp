import { useQuery } from '@tanstack/react-query';
import { appConfig } from '@/config/app.config';
import { unitParams, unitQueryKey, useUnitMutation } from '@/kits/master-data';
import { get, getFile, post, type ApiError } from '@/shared/api';
import { useBu } from '@/shared/session';

export interface AttachmentDto {
  AttachmentId: number;
  OwnerId: number;
  FileName: string;
  ContentType: string | null;
  FileSizeBytes: number;
  CreatedAt: string;
  CreatedById: number;
  CreatedByName: string;
}

export interface AttachmentsConfig {
  key: string;
  ownerParam: string;
  urls: { list: string; upload: string; download: string; remove: string };
}

export function createAttachments({ key, ownerParam, urls }: AttachmentsConfig) {
  function useList(ownerId: number) {
    const bu = useBu();
    return useQuery<AttachmentDto[], ApiError>({
      queryKey: unitQueryKey(bu, key, 'attachments', ownerId),
      queryFn: ({ signal }) =>
        get<AttachmentDto[]>(urls.list, { [ownerParam]: ownerId, ...unitParams(bu) }, { signal }),
    });
  }

  const useUpload = () =>
    useUnitMutation((bu, { ownerId, files }: { ownerId: number; files: File[] }) => {
      const body = new FormData();
      for (const file of files) body.append('files', file);
      return post(urls.upload, body, {
        params: { [ownerParam]: ownerId, ...unitParams(bu) },
        timeout: appConfig.uploadTimeout,
      });
    });

  const useRemove = () =>
    useUnitMutation((bu, attachmentId: number) =>
      post(urls.remove, undefined, { params: { attachmentId, ...unitParams(bu) } }),
    );

  function useFile() {
    const bu = useBu();
    return (attachmentId: number) => getFile(urls.download, { attachmentId, ...unitParams(bu) });
  }

  return { useList, useUpload, useRemove, useFile };
}

export type AttachmentsApi = ReturnType<typeof createAttachments>;
