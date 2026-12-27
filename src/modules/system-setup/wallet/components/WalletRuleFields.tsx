import { Form, Input, Segmented } from 'antd';
import { useTranslation } from 'react-i18next';
import { Dropzone, Field, FieldInput, FieldSection } from '@/shared/ui';
import {
  ROUNDING_TYPES,
  WALLET_FILE_ACCEPT,
  WALLET_REMARKS_MAX,
  WALLET_REMARKS_ROWS,
} from '../constants';
import type { WalletDto, WalletFormValues } from '../types';
import { WalletFile } from './WalletFile';

const RULES = [
  'IsReferenceRequired',
  'IsCustomerMobile',
  'IsRestrictReturnOrExchange',
  'IsEarnLoyaltyPoints',
] as const;

export function WalletRuleFields() {
  const { t } = useTranslation();
  const form = Form.useFormInstance<WalletFormValues>();
  const rounding = Form.useWatch('RoundingType', form);

  return (
    <FieldSection title={t('wallet.sectionRules')} columns={2}>
      <Field
        name="RoundingType"
        label={t('wallet.rounding')}
        className="erp-field-span-2"
        extra={rounding && t(`wallet.roundingHint.${rounding}`)}
      >
        <Segmented
          options={ROUNDING_TYPES.map((value) => ({
            value,
            label: t(`wallet.rounding.${value}`),
          }))}
        />
      </Field>
      {RULES.map((name) => (
        <Field key={name} name={name} label={t(`wallet.${name}`)} extra={t(`wallet.${name}Hint`)}>
          <FieldInput dataType="boolean" />
        </Field>
      ))}
    </FieldSection>
  );
}

export function WalletOtherFields({ row }: { row?: WalletDto }) {
  const { t } = useTranslation();

  return (
    <FieldSection title={t('wallet.sectionOther')} columns={2}>
      <Field name="Remarks" label={t('wallet.remarks')}>
        <Input.TextArea rows={WALLET_REMARKS_ROWS} maxLength={WALLET_REMARKS_MAX} showCount />
      </Field>
      <div className="erp-stack">
        <Field name="files" label={t('wallet.attachment')}>
          <Dropzone
            multiple={false}
            accept={WALLET_FILE_ACCEPT}
            hint={t(row?.AttachmentName ? 'wallet.attachmentReplace' : 'wallet.attachmentHint')}
          />
        </Field>
        {row?.AttachmentName && (
          <WalletFile walletId={row.WalletId} name={row.AttachmentName} editable />
        )}
      </div>
    </FieldSection>
  );
}
