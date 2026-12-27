import type { UploadFile } from 'antd';

export const filesOf = (picked: UploadFile[] = []): File[] =>
  picked.flatMap((file) => (file.originFileObj ? [file.originFileObj] : []));
