import { Form, Input, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import { DocumentDateField, useRequired } from '@/kits/documents';
import {
  OptionSelect,
  useBranchOptions,
  useOnlyOption,
  withSaved,
  type OptionSource,
} from '@/kits/lookups';
import type { VoucherDto } from '@/kits/vouchers';
import { Field, FieldInput, FieldSection, MoneyInput } from '@/shared/ui';
import { INSTRUMENT_NO_MAX, INSTRUMENT_TYPES, TEXT_MAX, VOUCHER_TYPES } from '../constants';
import { hasSides, isBank, isCash } from '../lines';
import { cashBankRowOf } from '../request';
import type { VoucherFormValues, VoucherType } from '../types';
import { HeadBalance } from './HeadBalance';

interface MoneyAccountProps {
  source: OptionSource;
  ledgerId?: number;
  branchId?: number;
  date?: string;
  onChange: (id?: number) => void;
}

function CashFields({ source, ledgerId, branchId, date, onChange }: MoneyAccountProps) {
  const { t } = useTranslation();
  const required = useRequired();
  useOnlyOption('CashAccountId', source.data);
  return (
    <Field
      name="CashAccountId"
      label={t('journal.cashAccount')}
      rules={required('journal.cashAccount')}
      extra={<HeadBalance chartofAccId={ledgerId} branchId={branchId} transactionDate={date} />}
    >
      <OptionSelect source={source} onChange={onChange} />
    </Field>
  );
}

function BankFields({ source, ledgerId, date, onChange }: MoneyAccountProps) {
  const { t } = useTranslation();
  const required = useRequired();
  return (
    <>
      <Field
        name="BankAccountId"
        label={t('journal.bankAccount')}
        rules={required('journal.bankAccount')}
        extra={<HeadBalance chartofAccId={ledgerId} transactionDate={date} />}
      >
        <OptionSelect source={source} onChange={onChange} />
      </Field>
      <Field name="InstrumentType" label={t('voucher.instrumentType')}>
        <Select
          options={INSTRUMENT_TYPES.map((value) => ({
            value,
            label: t(`journal.instrument_${value}`),
          }))}
        />
      </Field>
      <Field name="InstrumentNo" label={t('journal.instrumentNo')}>
        <Input maxLength={INSTRUMENT_NO_MAX} />
      </Field>
      <Field name="InstrumentDate" label={t('voucher.instrumentDate')}>
        <FieldInput dataType="date" />
      </Field>
    </>
  );
}

export function VoucherFields({
  type,
  saved,
  cashAccounts,
  bankAccounts,
  bankLedgerOf,
  ledgerId,
}: {
  type: VoucherType;
  saved?: VoucherDto;
  cashAccounts: OptionSource;
  bankAccounts: OptionSource;
  bankLedgerOf: (bankAccountId?: number) => number | undefined;
  ledgerId?: number;
}) {
  const { t } = useTranslation();
  const required = useRequired();
  const form = Form.useFormInstance<VoucherFormValues>();
  const branches = useBranchOptions();
  const own = saved && cashBankRowOf(saved);
  useOnlyOption('BranchId', branches.data);

  const startOver = () =>
    form.setFieldsValue({
      TemplateId: undefined,
      CashAccountId: undefined,
      BankAccountId: undefined,
      lines: [],
    });

  const dropOwnLine = (headId?: number) =>
    form.setFieldValue(
      'lines',
      form
        .getFieldValue('lines')
        .filter((line: VoucherFormValues['lines'][number]) => line.ChartOfAccId !== headId),
    );

  const account = {
    ledgerId,
    branchId: Form.useWatch('BranchId', form),
    date: Form.useWatch('TransactionDate', form),
  };

  return (
    <FieldSection title={t('journal.section')} columns={4}>
      <Field name="VoucherTypeId" label={t('journal.type')}>
        <Select<VoucherType>
          disabled={!!saved}
          options={VOUCHER_TYPES.map((value) => ({ value, label: t(`journal.type_${value}`) }))}
          onChange={startOver}
        />
      </Field>
      <DocumentDateField />
      <Field name="BranchId" label={t('document.branch')} rules={required('document.branch')}>
        <OptionSelect
          source={withSaved(branches, saved?.BranchId, saved?.BranchName)}
          disabled={!!saved}
        />
      </Field>
      <Field
        name="ControlAmount"
        label={t('journal.controlAmount')}
        tooltip={t('journal.controlHint')}
      >
        <MoneyInput />
      </Field>
      {isCash(type) && (
        <CashFields
          {...account}
          source={withSaved(cashAccounts, own?.ChartOfAccId, own?.ChartOfAccName)}
          onChange={dropOwnLine}
        />
      )}
      {isBank(type) && (
        <BankFields
          {...account}
          source={withSaved(bankAccounts, saved?.BankAccountId, own?.ChartOfAccName)}
          onChange={(id) => dropOwnLine(bankLedgerOf(id))}
        />
      )}
      <Field
        name="ManualNarration"
        label={t('voucher.narration')}
        className="erp-field-span-2"
        rules={hasSides(type) ? required('voucher.narration', true) : undefined}
      >
        <Input maxLength={TEXT_MAX} />
      </Field>
      <Field name="Remarks" label={t('document.remarks')} className="erp-field-span-2">
        <Input maxLength={TEXT_MAX} />
      </Field>
    </FieldSection>
  );
}
