import { Form, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRequired } from '@/kits/documents';
import { OptionSelect, withSaved } from '@/kits/lookups';
import { AppIcon, Field, FieldInput, FieldSection, MoneyInput } from '@/shared/ui';
import { useBankAccountTypes, useBankBranches, useBanks } from '../api';
import { BANK_TEXT_MAX, OVERDRAFT_TYPE } from '../constants';
import { ledgerOf } from '../request';
import type { BankAccountDto, BankAccountFormValues } from '../types';
import { BranchModal } from './BranchModal';
import { LedgerSelect } from './LedgerSelect';

export function BankAccountFields({ saved }: { saved?: BankAccountDto }) {
  const { t } = useTranslation();
  const required = useRequired();
  const form = Form.useFormInstance<BankAccountFormValues>();
  const bankId = Form.useWatch('BankId', form);
  const typeId = Form.useWatch('BankAccountTypeId', form);
  const [adding, setAdding] = useState(false);
  const banks = useBanks();
  const branches = useBankBranches(bankId);
  const types = useBankAccountTypes();
  const bank = banks.data?.find((option) => option.value === bankId);

  return (
    <>
      <FieldSection title={t('bankAccount.sectionAccount')} columns={2}>
        <Field
          name="BankAccHolderName"
          label={t('bankAccount.name')}
          rules={required('bankAccount.name', true)}
        >
          <Input maxLength={BANK_TEXT_MAX} autoFocus={!saved} />
        </Field>
        <Field
          name="BankAccountNumber"
          label={t('bankAccount.number')}
          rules={required('bankAccount.number', true)}
        >
          <Input maxLength={BANK_TEXT_MAX} />
        </Field>
        <Field
          name="BankId"
          label={t('bankAccount.bank')}
          rules={required('bankAccount.bank')}
          extra={bank?.code && t('bankAccount.shortNameIs', { name: bank.code })}
        >
          <OptionSelect
            source={withSaved(banks, saved?.BankId, saved?.BankName)}
            onChange={() => form.setFieldValue('BankBranchId', undefined)}
          />
        </Field>
        <Field
          name="BankBranchId"
          label={t('bankAccount.branch')}
          rules={required('bankAccount.branch')}
          extra={
            bank && (
              <button type="button" className="erp-linkbtn" onClick={() => setAdding(true)}>
                <AppIcon name="plus" /> {t('bankAccount.newBranch')}
              </button>
            )
          }
        >
          <OptionSelect
            source={
              saved?.BankId === bankId
                ? withSaved(branches, saved?.BankBranchId, saved?.BankBranchName)
                : branches
            }
            waitingFor={bankId ? undefined : t('bankAccount.bankFirst')}
          />
        </Field>
        <Field
          name="BankAccountTypeId"
          label={t('bankAccount.type')}
          rules={required('bankAccount.type')}
          extra={!!typeId && typeId !== OVERDRAFT_TYPE && t('bankAccount.ledgerAuto')}
        >
          <OptionSelect
            source={withSaved(types, saved?.BankAccountTypeId, saved?.BankAccountTypeName)}
          />
        </Field>
        <Field name="Signatory" label={t('bankAccount.signatory')}>
          <Input />
        </Field>
        <Field name="IsActive" label={t('master.active')}>
          <FieldInput dataType="boolean" />
        </Field>
      </FieldSection>
      {typeId === OVERDRAFT_TYPE && (
        <FieldSection
          title={t('bankAccount.sectionOverdraft')}
          description={t('bankAccount.overdraftText')}
          columns={2}
        >
          <Field
            name="ChartOfAccId"
            label={t('bankAccount.ledger')}
            rules={required('bankAccount.ledger')}
          >
            <LedgerSelect
              saved={
                saved?.ChartOfAccId
                  ? { value: saved.ChartOfAccId, label: ledgerOf(saved) }
                  : undefined
              }
            />
          </Field>
          <Field
            name="LimitAmount"
            label={t('bankAccount.limit')}
            rules={[
              ...required('bankAccount.limit'),
              { type: 'number', min: 0.01, message: t('bankAccount.limitPositive') },
            ]}
          >
            <MoneyInput />
          </Field>
        </FieldSection>
      )}
      {bank && (
        <BranchModal
          open={adding}
          bank={bank}
          onClose={() => setAdding(false)}
          onCreated={(branchId) => form.setFieldValue('BankBranchId', branchId)}
        />
      )}
    </>
  );
}
