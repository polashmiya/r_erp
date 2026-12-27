import { Form, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect } from '@/kits/lookups';
import { Field, FieldInput, FieldSection, NumberStepper } from '@/shared/ui';
import { upperText } from '@/shared/utils';
import { useWalletTypes } from '../api';
import { WALLET_CODE_MAX, WALLET_NAME_MAX } from '../constants';
import { WALLET_TYPE_RULES } from '../request';
import type { WalletFormValues } from '../types';

export function WalletBasicFields() {
  const { t } = useTranslation();
  const form = Form.useFormInstance<WalletFormValues>();
  const types = useWalletTypes();

  const applyRules = (type?: number) => {
    const rules = type && WALLET_TYPE_RULES[type];
    if (rules) form.setFieldsValue(rules);
  };

  return (
    <FieldSection title={t('wallet.sectionBasic')} columns={2}>
      <Field
        name="WalletName"
        label={t('wallet.name')}
        rules={[
          {
            required: true,
            whitespace: true,
            message: t('field.required', { label: t('wallet.name') }),
          },
        ]}
      >
        <Input maxLength={WALLET_NAME_MAX} placeholder={t('wallet.namePlaceholder')} autoFocus />
      </Field>
      <Field
        name="WalletTypeId"
        label={t('wallet.type')}
        rules={[{ required: true, message: t('field.required', { label: t('wallet.type') }) }]}
        extra={t('wallet.typeHint')}
      >
        <OptionSelect source={types} onChange={applyRules} />
      </Field>
      <Field
        name="WalletCode"
        label={t('wallet.code')}
        normalize={upperText}
        extra={t('wallet.codeHint')}
      >
        <Input maxLength={WALLET_CODE_MAX} />
      </Field>
      <Field name="DisplayOrder" label={t('wallet.order')} extra={t('wallet.orderHint')}>
        <NumberStepper min={1} />
      </Field>
      <Field name="IsActive" label={t('wallet.active')} extra={t('wallet.activeHint')}>
        <FieldInput dataType="boolean" />
      </Field>
    </FieldSection>
  );
}
