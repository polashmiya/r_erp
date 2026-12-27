import { Form } from 'antd';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import { TextField } from '@/modules/system-setup/supplier-profile/components/TextField';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { useGenderOptions, useMaritalStatusOptions } from '../api';
import { CUSTOMER_MAX_LENGTH, FIRST_VALID_DATE, NID_PATTERN } from '../constants';
import { useOptionLabel } from '../labels';
import { canHaveMarriageDate } from '../request';
import type { CustomerFormValues } from '../types';

export function CustomerPersonalFields() {
  const { t } = useTranslation();
  const form = Form.useFormInstance<CustomerFormValues>();
  const marital = Form.useWatch('MaritalStatus', form);
  const genders = useGenderOptions();
  const statuses = useMaritalStatusOptions();
  const optionLabel = useOptionLabel();
  const toOptions = (names: { label: string }[] = []) =>
    names.map(({ label }) => ({ value: label, label: optionLabel(label) }));

  const dateRule = (message: string, isValid: (date: string) => boolean) => ({
    validator: (_rule: unknown, date?: string | null) =>
      !date || isValid(date) ? Promise.resolve() : Promise.reject(new Error(message)),
  });
  const pastDate = (label: string) =>
    dateRule(
      t('party.invalid', { label }),
      (date) => !dayjs(date).isBefore(FIRST_VALID_DATE) && !dayjs(date).isAfter(dayjs()),
    );
  const afterBirth = dateRule(t('customerProfile.marriageBeforeBirth'), (date) => {
    const birthday = form.getFieldValue('BirthdayDate');
    return !birthday || !dayjs(date).isBefore(birthday, 'day');
  });

  return (
    <FieldSection title={t('customerProfile.sectionPersonal')} columns={2}>
      <Field name="Gender" label={t('customerProfile.gender')}>
        <FieldInput
          dataType="select"
          placeholder={t('lookup.select')}
          options={toOptions(genders.data)}
        />
      </Field>
      <Field
        name="BirthdayDate"
        label={t('customerProfile.birthday')}
        rules={[pastDate(t('customerProfile.birthday'))]}
      >
        <FieldInput dataType="date" />
      </Field>
      <Field name="MaritalStatus" label={t('customerProfile.maritalStatus')}>
        <FieldInput
          dataType="select"
          placeholder={t('lookup.select')}
          options={toOptions(statuses.data)}
        />
      </Field>
      {canHaveMarriageDate(marital) && (
        <Field
          name="MarriageDate"
          label={t('customerProfile.marriageDate')}
          dependencies={['BirthdayDate']}
          rules={[pastDate(t('customerProfile.marriageDate')), afterBirth]}
        >
          <FieldInput dataType="date" />
        </Field>
      )}
      <TextField
        name="Nid"
        label={t('customerProfile.nid')}
        max={CUSTOMER_MAX_LENGTH.nid}
        pattern={NID_PATTERN}
      />
    </FieldSection>
  );
}
