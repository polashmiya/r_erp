import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { TextField } from '@/modules/system-setup/supplier-profile/components/TextField';
import {
  MAX_AMOUNT,
  MAX_CREDIT_DAYS,
  PROFILE_MAX_LENGTH,
} from '@/modules/system-setup/supplier-profile/constants';
import { Field, FieldInput, FieldSection, MoneyInput, NumberStepper } from '@/shared/ui';
import { formatDate, formatNumber } from '@/shared/utils';
import { usePointOfferOptions } from '../api';
import { MAX_POINT_DAYS } from '../constants';
import type { CustomerDto } from '../types';

export function CustomerTermsFields({ row }: { row?: CustomerDto }) {
  const { t } = useTranslation();
  const offers = usePointOfferOptions();
  const offer = t('customerProfile.pointOffer');

  return (
    <FieldSection title={t('customerProfile.sectionTerms')} columns={2}>
      <Field name="CreditLimit" label={t('party.creditLimit')}>
        <MoneyInput max={MAX_AMOUNT} />
      </Field>
      <Field name="CreditDays" label={t('customerProfile.creditDays')}>
        <NumberStepper max={MAX_CREDIT_DAYS} />
      </Field>
      <Field
        name="PointOfferId"
        label={offer}
        rules={[
          { required: !row || !!row.PointOfferId, message: t('field.required', { label: offer }) },
        ]}
        extra={
          row &&
          t('customerProfile.pointsNow', {
            points: formatNumber(row.BonusPoint, 2),
            date: formatDate(row.LastPointRedeemDate),
          })
        }
      >
        <OptionSelect source={withSaved(offers, row?.PointOfferId, row?.PointOfferName)} />
      </Field>
      <Field
        name="PointExpiryDays"
        label={t('customerProfile.pointExpiry')}
        extra={t('customerProfile.pointExpiryHint')}
      >
        <NumberStepper max={MAX_POINT_DAYS} />
      </Field>
    </FieldSection>
  );
}

export function CustomerTaxFields() {
  const { t } = useTranslation();

  return (
    <FieldSection title={t('party.sectionTax')} columns={2}>
      <Field
        name="IsForeign"
        label={t('customerProfile.isForeign')}
        extra={t('customerProfile.foreignHint')}
      >
        <FieldInput dataType="boolean" />
      </Field>
      <Field
        name="IsAnonymous"
        label={t('customerProfile.isAnonymous')}
        extra={t('customerProfile.anonymousHint')}
      >
        <FieldInput dataType="boolean" />
      </Field>
      <Field
        name="IsVatNotApplicable"
        label={t('customerProfile.noVat')}
        extra={t('customerProfile.noVatHint')}
      >
        <FieldInput dataType="boolean" />
      </Field>
      <TextField
        name="TradeLicenseNumber"
        label={t('customerProfile.tradeLicense')}
        max={PROFILE_MAX_LENGTH.taxId}
      />
      <TextField name="TinNumber" label={t('party.tin')} max={PROFILE_MAX_LENGTH.taxId} />
      <TextField name="BinNumber" label={t('party.bin')} max={PROFILE_MAX_LENGTH.taxId} />
    </FieldSection>
  );
}
