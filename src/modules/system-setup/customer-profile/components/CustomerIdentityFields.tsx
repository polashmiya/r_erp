import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { useCustomerGroupOptions } from '@/modules/system-setup/customer-group/api';
import { TextField } from '@/modules/system-setup/supplier-profile/components/TextField';
import {
  EMAIL_PATTERN,
  NO_SPACE_PATTERN,
  PHONE_PATTERN,
  PROFILE_MAX_LENGTH,
} from '@/modules/system-setup/supplier-profile/constants';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { useOfficeOptions } from '../api';
import { CUSTOMER_MAX_LENGTH } from '../constants';
import type { CustomerDto } from '../types';

export function CustomerBasicFields({ row }: { row?: CustomerDto }) {
  const { t } = useTranslation();
  const offices = useOfficeOptions();
  const groups = useCustomerGroupOptions();
  const office = t('customerProfile.office');

  return (
    <FieldSection
      title={t('customerProfile.sectionBasic')}
      description={t('customerProfile.basicText')}
      columns={2}
    >
      <TextField
        name="CustomerName"
        label={t('customerProfile.name')}
        max={PROFILE_MAX_LENGTH.name}
        placeholder={t('customerProfile.namePlaceholder')}
        required
        autoFocus
      />
      <TextField
        name="BillingName"
        label={t('customerProfile.billingName')}
        max={PROFILE_MAX_LENGTH.name}
        placeholder={t('customerProfile.billingPlaceholder')}
        required={!row || !!row.BillingName}
      />
      <TextField
        name="CustomerCode"
        label={t('customerProfile.code')}
        max={PROFILE_MAX_LENGTH.code}
        pattern={NO_SPACE_PATTERN}
        extra={row ? t('party.codeLocked') : t('party.codeAuto')}
        disabled={!!row}
      />
      <Field
        name="OfficeId"
        label={office}
        rules={[
          { required: !row || !!row.OfficeId, message: t('field.required', { label: office }) },
        ]}
      >
        <OptionSelect source={withSaved(offices, row?.OfficeId, row?.OfficeName)} />
      </Field>
      <Field name="GroupId" label={t('customerProfile.group')}>
        <OptionSelect source={withSaved(groups, row?.GroupId, row?.GroupName)} />
      </Field>
      <Field name="IsActive" label={t('party.active')} extra={t('customerProfile.activeHint')}>
        <FieldInput dataType="boolean" />
      </Field>
      <TextField
        name="Remarks"
        label={t('customerProfile.remarks')}
        max={CUSTOMER_MAX_LENGTH.remarks}
        multiline
      />
    </FieldSection>
  );
}

export function CustomerContactFields({ row }: { row?: CustomerDto }) {
  const { t } = useTranslation();

  return (
    <FieldSection title={t('party.sectionContact')} columns={2}>
      <TextField
        name="Mobile"
        label={t('party.mobile')}
        max={PROFILE_MAX_LENGTH.phone}
        pattern={PHONE_PATTERN}
        placeholder={t('party.phonePlaceholder')}
        required={!row || !!row.Mobile}
      />
      <TextField
        name="Email"
        label={t('party.email')}
        max={PROFILE_MAX_LENGTH.short}
        pattern={EMAIL_PATTERN}
      />
      <TextField
        name="ContactPerson"
        label={t('party.contactPerson')}
        max={PROFILE_MAX_LENGTH.short}
      />
      <TextField
        name="ContactNo"
        label={t('customerProfile.contactNo')}
        max={PROFILE_MAX_LENGTH.phone}
        pattern={PHONE_PATTERN}
        placeholder={t('party.phonePlaceholder')}
      />
      <TextField
        name="BillingAddress"
        label={t('customerProfile.billingAddress')}
        max={CUSTOMER_MAX_LENGTH.address}
        multiline
      />
    </FieldSection>
  );
}
