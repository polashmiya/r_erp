import { Input } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Field, FormModal } from '@/shared/ui';
import { REASON_MAX } from './constants';
import { useRequired } from './useRequired';

export function ReasonModal({
  open,
  title,
  text,
  label,
  submitText,
  onSubmit,
  onClose,
}: {
  open: boolean;
  title: string;
  text?: ReactNode;
  label: string;
  submitText: string;
  onSubmit: (reason: string) => Promise<void>;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const required = useRequired();
  return (
    <FormModal<{ reason: string }>
      open={open}
      title={title}
      subtitle={text}
      submitText={submitText}
      danger
      onSubmit={({ reason }) => onSubmit(reason.trim())}
      onClose={onClose}
    >
      <Field name="reason" label={t(label)} rules={required(label, true)}>
        <Input.TextArea maxLength={REASON_MAX} showCount autoSize={{ minRows: 4 }} />
      </Field>
    </FormModal>
  );
}
