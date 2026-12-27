import { Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { Field, FieldGrid } from '@/shared/ui';
import { upperText } from '@/shared/utils';

export function DepartmentFormFields({ editing }: { editing: boolean }) {
  const { t } = useTranslation();
  const name = t('department.fieldName');

  return (
    <FieldGrid columns={2}>
      <Field
        name="DepartmentName"
        label={name}
        rules={[
          { required: true, whitespace: true, message: t('field.required', { label: name }) },
        ]}
      >
        <Input placeholder={t('department.namePlaceholder')} autoFocus />
      </Field>
      <Field
        name="DepartmentCode"
        label={t('department.fieldCode')}
        normalize={upperText}
        extra={editing ? t('department.codeLocked') : t('department.codeAuto')}
      >
        <Input placeholder={t('department.codePlaceholder')} disabled={editing} />
      </Field>
    </FieldGrid>
  );
}
