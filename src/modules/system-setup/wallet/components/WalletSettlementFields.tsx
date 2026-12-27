import { Form, Segmented, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { OptionSelect, withCurrent, type LookupItem } from '@/kits/lookups';
import { Field, FieldInput, FieldSection, PercentInput } from '@/shared/ui';
import { branchLabel, useWalletBankAccounts, useWalletBranches } from '../api';
import type { WalletDto, WalletFormValues } from '../types';

const savedBank = (row?: WalletDto): LookupItem | null =>
  row?.BankAccountId
    ? {
        value: row.BankAccountId,
        label: [row.BankAccountNo, row.BankName, row.BankBranchName].filter(Boolean).join(' · '),
      }
    : null;

export function WalletSettlementFields({ saved }: { saved?: WalletDto }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<WalletFormValues>();
  const cash = Form.useWatch('IsCash', form);
  const scope = Form.useWatch('scope', form);
  const banks = useWalletBankAccounts();
  const branches = useWalletBranches();
  const branchOptions = (saved?.Branches ?? []).reduce(
    (items, branch) => withCurrent(items, { value: branch.BranchId, label: branchLabel(branch) }),
    branches.data,
  );

  return (
    <>
      <FieldSection title={t('wallet.sectionSettlement')} columns={2}>
        <Field
          name="CommissionPercentage"
          label={t('wallet.commission')}
          rules={[
            { required: true, message: t('field.required', { label: t('wallet.commission') }) },
          ]}
          extra={t('wallet.commissionHint')}
        >
          <PercentInput className="erp-w-full" />
        </Field>
        <Field name="IsCash" label={t('wallet.isCash')} extra={t('wallet.isCashHint')}>
          <FieldInput dataType="boolean" />
        </Field>
        {!cash && (
          <Field
            name="BankAccountId"
            label={t('wallet.bankAccount')}
            className="erp-field-span-2"
            rules={[
              { required: true, message: t('field.required', { label: t('wallet.bankAccount') }) },
            ]}
          >
            <OptionSelect source={{ ...banks, data: withCurrent(banks.data, savedBank(saved)) }} />
          </Field>
        )}
      </FieldSection>
      <FieldSection title={t('wallet.sectionBranch')} columns={2}>
        <Field name="scope" label={t('wallet.availableIn')}>
          <Segmented
            options={[
              { value: 'all', label: t('wallet.scopeAll') },
              { value: 'selected', label: t('wallet.scopeSelected') },
            ]}
          />
        </Field>
        {scope === 'selected' && (
          <Field
            name="BranchIds"
            label={t('wallet.branches')}
            rules={[{ required: true, type: 'array', message: t('wallet.branchesRequired') }]}
          >
            <Select<number[]>
              mode="multiple"
              allowClear
              optionFilterProp="label"
              options={branchOptions}
              loading={branches.isFetching}
              placeholder={t('lookup.select')}
            />
          </Field>
        )}
      </FieldSection>
    </>
  );
}
