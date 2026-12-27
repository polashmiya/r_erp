import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { useSupplierGroupOptions } from '@/modules/system-setup/supplier-group/api';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { EMAIL_PATTERN, NO_SPACE_PATTERN, PHONE_PATTERN, PROFILE_MAX_LENGTH } from '../constants';
import type { SupplierDto } from '../types';
import { TextField } from './TextField';

export function SupplierBasicFields({ row, saved }: { row?: SupplierDto; saved?: SupplierDto }) {
  const { t } = useTranslation();
  const groups = useSupplierGroupOptions();
  const group = t('supplierProfile.group');

  return (
    <FieldSection
      title={t('supplierProfile.sectionBasic')}
      description={t('supplierProfile.basicText')}
      columns={2}
    >
      <TextField
        name="SupplierName"
        label={t('supplierProfile.name')}
        max={PROFILE_MAX_LENGTH.name}
        placeholder={t('supplierProfile.namePlaceholder')}
        required
        autoFocus
      />
      <TextField
        name="BusinessName"
        label={t('supplierProfile.businessName')}
        max={PROFILE_MAX_LENGTH.name}
      />
      <TextField
        name="SupplierCode"
        label={t('supplierProfile.code')}
        max={PROFILE_MAX_LENGTH.code}
        pattern={NO_SPACE_PATTERN}
        extra={row ? t('party.codeLocked') : t('party.codeAuto')}
        disabled={!!row}
      />
      <Field
        name="GroupId"
        label={group}
        rules={[
          { required: !row || !!row.GroupId, message: t('field.required', { label: group }) },
        ]}
      >
        <OptionSelect source={withSaved(groups, saved?.GroupId, saved?.GroupName)} />
      </Field>
      <Field name="IsActive" label={t('party.active')} extra={t('supplierProfile.activeHint')}>
        <FieldInput dataType="boolean" />
      </Field>
      <TextField name="Notes" label={t('supplierProfile.notes')} multiline />
    </FieldSection>
  );
}

export function SupplierContactFields({ row }: { row?: SupplierDto }) {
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
        name="AlternateMobile"
        label={t('supplierProfile.alternateMobile')}
        max={PROFILE_MAX_LENGTH.phone}
        pattern={PHONE_PATTERN}
        placeholder={t('party.phonePlaceholder')}
      />
      <TextField
        name="ContactPerson"
        label={t('party.contactPerson')}
        max={PROFILE_MAX_LENGTH.short}
      />
      <TextField
        name="Email"
        label={t('party.email')}
        max={PROFILE_MAX_LENGTH.short}
        pattern={EMAIL_PATTERN}
      />
      <TextField name="City" label={t('supplierProfile.city')} max={PROFILE_MAX_LENGTH.name} />
      <TextField
        name="Address"
        label={t('supplierProfile.address')}
        required={!row || !!row.Address}
        multiline
      />
    </FieldSection>
  );
}
