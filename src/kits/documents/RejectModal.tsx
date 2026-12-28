import { Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { Field, FormModal } from '@/shared/ui';
import { REJECT_REASON_MAX } from './constants';
import { useRequired } from './useRequired';

export function RejectModal({
  open,
  code,
  onReject,
  onClose,
}: {
  open: boolean;
  code?: string;
  onReject: (reason: string) => Promise<void>;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const required = useRequired();
  return (
    <FormModal<{ reason: string }>
      open={open}
      title={t('document.rejectTitle', { code })}
      submitText={t('document.reject')}
      danger
      onSubmit={({ reason }) => onReject(reason.trim())}
      onClose={onClose}
    >
      <Field
        name="reason"
        label={t('document.rejectReason')}
        rules={required('document.rejectReason', true)}
      >
        <Input.TextArea maxLength={REJECT_REASON_MAX} showCount autoSize={{ minRows: 4 }} />
      </Field>
    </FormModal>
  );
}
