import { Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { MESSAGE_MAX_LENGTH, MESSAGE_ROWS } from '../constants';

export function MessageFields() {
  const { t } = useTranslation();
  const label = t('counterMessage.fieldText');

  return (
    <FieldSection title={t('counterMessage.sectionMessage')} columns={2}>
      <Field
        name="MessageText"
        label={label}
        className="erp-field-span-2"
        rules={[{ required: true, whitespace: true, message: t('field.required', { label }) }]}
        extra={t('counterMessage.textHint')}
      >
        <Input.TextArea
          rows={MESSAGE_ROWS}
          maxLength={MESSAGE_MAX_LENGTH}
          showCount
          placeholder={t('counterMessage.textPlaceholder')}
        />
      </Field>
      <Field name="isActive" label={t('counterMessage.fieldActive')}>
        <FieldInput dataType="boolean" />
      </Field>
    </FieldSection>
  );
}
