import { Input, type FormItemProps } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Field, FieldInput, usePlaceholder } from '@/shared/ui';

export interface TextFieldProps {
  name: string;
  label: string;
  max?: number;
  required?: boolean;
  pattern?: RegExp;
  placeholder?: string;
  extra?: ReactNode;
  multiline?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
}

export function TextField({
  name,
  label,
  max,
  required = false,
  pattern,
  placeholder,
  extra,
  multiline = false,
  disabled,
  autoFocus,
}: TextFieldProps) {
  const { t } = useTranslation();
  const placeholderFor = usePlaceholder();
  const rules: FormItemProps['rules'] = [
    { required, whitespace: required, message: t('field.required', { label }) },
  ];
  if (pattern)
    rules.push({
      pattern,
      transform: (value?: string) => value?.trim(),
      message: t('party.invalid', { label }),
    });
  const input = { maxLength: max, placeholder: placeholder ?? placeholderFor('enter', label) };

  return (
    <Field
      name={name}
      label={label}
      rules={rules}
      extra={extra}
      wide={autoFocus}
      className={multiline ? 'erp-field-span-2' : undefined}
    >
      {multiline ? (
        <FieldInput dataType="textarea" {...input} />
      ) : (
        <Input {...input} disabled={disabled} autoFocus={autoFocus} />
      )}
    </Field>
  );
}
