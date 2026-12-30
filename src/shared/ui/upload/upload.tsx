import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { Button, Upload, type UploadFile, type UploadProps } from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from '@/shared/ui/data-display/BarList';
import { formatBytes } from '@/shared/utils/format';

export interface DropzoneProps {
  value?: UploadFile[];
  onChange?: (files: UploadFile[]) => void;
  accept?: string;
  hint?: string;
  multiple?: boolean;
  disabled?: boolean;
}

export function Dropzone({
  value = [],
  onChange,
  accept,
  hint,
  multiple = true,
  disabled,
}: DropzoneProps) {
  const { t } = useTranslation();
  const props: UploadProps = {
    accept,
    multiple,
    disabled,
    fileList: value,
    maxCount: multiple ? undefined : 1,
    showUploadList: false,
    beforeUpload: () => false,
    onChange: ({ file, fileList }) => {
      const isLastOfBatch = file.uid === fileList.at(-1)?.uid;
      if (isLastOfBatch) onChange?.(fileList);
    },
  };

  return (
    <div className="erp-stack">
      <Upload.Dragger {...props} className="erp-dropzone">
        <span className="erp-dropzone__icon">
          <AppIcon name="cloud-upload" />
        </span>
        <span className="erp-dropzone__title">
          {t('upload.drop')} <span className="erp-dropzone__link">{t('upload.browse')}</span>
        </span>
        {hint && <span className="erp-dropzone__hint">{hint}</span>}
      </Upload.Dragger>
      {value.map((file) => (
        <FileItem
          key={file.uid}
          file={file}
          onRemove={
            disabled ? undefined : () => onChange?.(value.filter((f) => f.uid !== file.uid))
          }
        />
      ))}
    </div>
  );
}

function fileIcon(name: string) {
  if (/\.pdf$/i.test(name)) return { icon: <AppIcon name="file-pdf" />, tone: 'danger' };
  if (/\.(png|jpe?g|gif|webp|svg)$/i.test(name))
    return { icon: <AppIcon name="file-image" />, tone: 'info' };
  return { icon: <AppIcon name="file" />, tone: 'neutral' };
}

export function FileItem({
  file,
  extra,
  onRemove,
}: {
  file: UploadFile;
  extra?: ReactNode;
  onRemove?: () => void;
}) {
  const { t } = useTranslation();
  const { icon, tone } = fileIcon(file.name);
  const uploading = file.status === 'uploading';

  return (
    <div className="erp-file">
      <span className={`erp-file__icon erp-file__icon--${tone}`}>{icon}</span>
      <div className="erp-file__body">
        <span className="erp-file__name">{file.name}</span>
        {uploading ? (
          <ProgressBar percent={file.percent ?? 0} label={file.name} />
        ) : (
          <span className="erp-file__meta">
            {[file.size ? formatBytes(file.size) : null, !extra && t('upload.ready')]
              .filter(Boolean)
              .join(' · ')}
          </span>
        )}
      </div>
      {extra}
      {onRemove && (
        <Button
          type="text"
          size="small"
          icon={<AppIcon name="close" />}
          aria-label={t('upload.remove', { name: file.name })}
          onClick={onRemove}
        />
      )}
    </div>
  );
}

export function ImageDrop({
  value,
  onChange,
  accept = 'image/*',
  hint,
  disabled,
}: {
  value?: UploadFile[];
  onChange?: (files: UploadFile[]) => void;
  accept?: string;
  hint?: string;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const file = value?.[0];
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    const blob = file?.originFileObj;
    if (!blob) {
      setPreview(file?.url ?? null);
      return;
    }
    const url = URL.createObjectURL(blob);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="erp-imagedrop">
      <Upload.Dragger
        accept={accept}
        multiple={false}
        disabled={disabled}
        showUploadList={false}
        beforeUpload={() => false}
        fileList={value ?? []}
        onChange={({ fileList }) => onChange?.(fileList.slice(-1))}
      >
        {preview ? (
          <img
            src={preview}
            alt={file?.name ?? ''}
            className="erp-imagedrop__img"
            onError={() => setPreview(null)}
          />
        ) : (
          <span className="erp-imagedrop__empty">
            <AppIcon name="image" className="erp-imagedrop__icon" />
            <span className="erp-imagedrop__title">{t('upload.dropImage')}</span>
            {hint && <span className="erp-imagedrop__hint">{hint}</span>}
          </span>
        )}
      </Upload.Dragger>
      {file && !disabled && (
        <Button
          type="link"
          size="small"
          onClick={() => onChange?.([])}
          className="erp-linkbtn-plain"
        >
          {t('upload.removeImage')}
        </Button>
      )}
    </div>
  );
}
