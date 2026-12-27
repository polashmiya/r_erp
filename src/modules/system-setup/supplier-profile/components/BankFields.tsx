import { Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { Field, FieldInput, FieldSection } from '@/shared/ui';
import { PHONE_PATTERN, PROFILE_MAX_LENGTH } from '../constants';
import { useBankBranchOptions, useBankOptions, useMobileBankingOptions } from '../lookups';
import type { ProfileBankDto, ProfileBankFormValues } from '../types';
import { TextField } from './TextField';

export function BankFields({ saved }: { saved?: ProfileBankDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<ProfileBankFormValues>();
  const bankId = Form.useWatch('BankId', form);
  const provider = Form.useWatch('MobileBankingName', form);
  const banks = useBankOptions();
  const branches = useBankBranchOptions(bankId);
  const providers = useMobileBankingOptions();
  const branch = t('party.bankBranch');

  const changeBranch = (branchId?: number) =>
    form.setFieldValue(
      'RoutingNo',
      branches.data?.find((option) => option.value === branchId)?.code ?? '',
    );

  return (
    <FieldSection title={t('party.sectionBank')} description={t('party.bankText')} columns={2}>
      <Field name="BankId" label={t('party.bank')}>
        <OptionSelect
          source={withSaved(banks, saved?.BankId, saved?.BankName)}
          onChange={() => form.setFieldsValue({ BankBranchId: undefined, RoutingNo: '' })}
        />
      </Field>
      <Field
        name="BankBranchId"
        label={branch}
        rules={[{ required: !!bankId, message: t('field.required', { label: branch }) }]}
      >
        <OptionSelect
          source={
            saved?.BankId === bankId
              ? withSaved(branches, saved?.BankBranchId, saved?.BankBranchName)
              : branches
          }
          waitingFor={bankId ? undefined : t('party.bankFirst')}
          onChange={changeBranch}
        />
      </Field>
      {!!bankId && (
        <>
          <TextField
            name="BankAccountName"
            label={t('party.accountName')}
            max={PROFILE_MAX_LENGTH.short}
            required
          />
          <TextField
            name="BankAccountNumber"
            label={t('party.accountNumber')}
            max={PROFILE_MAX_LENGTH.short}
            required
          />
          <TextField
            name="RoutingNo"
            label={t('party.routing')}
            max={PROFILE_MAX_LENGTH.short}
            placeholder={t('party.routingPlaceholder')}
          />
        </>
      )}
      <Field name="MobileBankingName" label={t('party.mobileBanking')}>
        <FieldInput
          dataType="select"
          placeholder={t('lookup.select')}
          options={providers.data?.map(({ label }) => ({ value: label, label }))}
        />
      </Field>
      {!!provider && (
        <TextField
          name="MobileBankingNumber"
          label={t('party.mobileBankingNumber')}
          max={PROFILE_MAX_LENGTH.phone}
          pattern={PHONE_PATTERN}
          required
        />
      )}
    </FieldSection>
  );
}
