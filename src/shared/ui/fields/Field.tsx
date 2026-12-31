import { AppIcon } from '@/shared/ui/icons/AppIcon';
import { Form, type FormItemProps } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StatusTag } from '@/shared/ui/data-display/StatusTag';
import { FieldLabelContext } from './phone-form';

export interface FieldProps extends FormItemProps {
  custom?: boolean;
  rule?: ReactNode;
  wide?: boolean;
}

export function Field({ label, custom = false, rule, wide, className, ...props }: FieldProps) {
  const { t } = useTranslation();

  const decorated =
    label && (custom || rule) ? (
      <span className="erp-field-label">
        {label}
        {custom && <StatusTag tone="violet">{t('field.custom')}</StatusTag>}
        {rule && (
          <span className="erp-field-rule">
            <AppIcon name="branches" />
            {rule}
          </span>
        )}
      </span>
    ) : (
      label
    );

  return (
    <FieldLabelContext.Provider value={label}>
      <Form.Item
        label={decorated}
        className={[wide && 'erp-field-wide', className].filter(Boolean).join(' ')}
        {...props}
      />
    </FieldLabelContext.Provider>
  );
}

export type FieldColumns = 1 | 2 | 3 | 4 | 6;

export function FieldGrid({ columns, children }: { columns?: FieldColumns; children: ReactNode }) {
  return (
    <div className={columns ? `erp-field-grid erp-field-grid--${columns}` : 'erp-field-grid'}>
      {children}
    </div>
  );
}
