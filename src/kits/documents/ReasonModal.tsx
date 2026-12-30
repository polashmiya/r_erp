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
  optional = false,
  submitText,
  onSubmit,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  text?: ReactNode;
  label: string;
  optional?: boolean;
  submitText: string;
  onSubmit: (reason: string) => Promise<void>;
  onClose: () => void;
  children?: ReactNode;
}) {
  const { t } = useTranslation();
  const required = useRequired();
  return (
    <FormModal<{ reason?: string }>
      open={open}
      title={title}
      subtitle={text}
      submitText={submitText}
      danger={!optional}
      onSubmit={({ reason = '' }) => onSubmit(reason.trim())}
      onClose={onClose}
    >
      <div className="erp-stack">
        {children}
        <Field name="reason" label={t(label)} rules={optional ? [] : required(label, true)}>
          <Input.TextArea maxLength={REASON_MAX} showCount autoSize={{ minRows: 4 }} />
        </Field>
      </div>
    </FormModal>
  );
}
