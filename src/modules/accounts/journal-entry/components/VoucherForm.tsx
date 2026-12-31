import { App, Form, Input } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { LinesSection, toTotalRows, useRequired } from '@/kits/documents';
import { toItems, useBranchOptions, type OptionSource } from '@/kits/lookups';
import { messageOf } from '@/kits/master-data';
import type { VoucherDto } from '@/kits/vouchers';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, Field, FieldSection, FormPageLayout } from '@/shared/ui';
import { formatDate, formatMoney } from '@/shared/utils';
import {
  useBankAccounts,
  useCashAccounts,
  useCreateTemplateAndVoucher,
  useSaveVoucher,
} from '../api';
import { JOURNAL_LOCATION, JOURNAL_PENDING, OVERDRAFT_TYPE, TEXT_MAX, VOUCHER } from '../constants';
import { hasSides, isBank, isCash, isReceive, linesProblem, totalsOf } from '../lines';
import { newVoucher, nextVoucher, toVoucherValues } from '../request';
import type { VoucherFormValues, VoucherLine } from '../types';
import { TemplateFields } from './TemplateFields';
import { TemplateNameModal } from './TemplateNameModal';
import { VoucherFields } from './VoucherFields';
import { VoucherLines } from './VoucherLines';

const DETAIL_FIELDS = ['TransactionDate', 'BranchId', 'CashAccountId', 'BankAccountId'];

interface Naming {
  save: (name: string) => Promise<void>;
  cancel: () => void;
}

export function VoucherForm({ saved }: { saved?: VoucherDto }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const required = useRequired();
  const navigate = useNavigate();
  const bu = useBu();
  const access = usePermission(JOURNAL_LOCATION);
  const [form] = Form.useForm<VoucherFormValues>();
  const [initial] = useState(() => (saved ? toVoucherValues(saved) : newVoucher()));
  const [naming, setNaming] = useState<Naming>();
  const save = useSaveVoucher();
  const saveBoth = useCreateTemplateAndVoucher();

  const type = Form.useWatch('VoucherTypeId', form) ?? initial.VoucherTypeId;
  const cashId = Form.useWatch('CashAccountId', form);
  const bankId = Form.useWatch('BankAccountId', form);
  const branchId = Form.useWatch('BranchId', form);
  const date = Form.useWatch('TransactionDate', form);
  const lines = Form.useWatch('lines', form) ?? initial.lines;
  const branches = useBranchOptions();

  const cashAccounts = useCashAccounts(isCash(type));
  const banks = useBankAccounts(isBank(type));
  const usableBanks = banks.data?.filter(
    (row) => type !== VOUCHER.bankReceive || row.BankAccountTypeId !== OVERDRAFT_TYPE,
  );
  const bankAccounts = {
    ...banks,
    data:
      usableBanks &&
      toItems(
        usableBanks,
        (row) => row.BankAccountId,
        (row) => `${row.BankName} · ${row.BankAccountNumber}`,
      ),
  };
  const bankLedgerOf = (id?: number) =>
    banks.data?.find((row) => row.BankAccountId === id)?.ChartOfAccId;
  const savedLedger = bankId === saved?.BankAccountId ? saved?.BankChartOfAccId : undefined;
  const ledgerId = isCash(type) ? cashId : (bankLedgerOf(bankId) ?? savedLedger ?? undefined);
  const sides = hasSides(type);
  const title = saved ? t('document.editTitle', { code: saved.Code }) : t('journal.new');
  const nameIn = (source: OptionSource, id?: number) =>
    source.data?.find((item) => item.value === id)?.label;
  const { debit, credit, total } = totalsOf(lines);
  const totals = toTotalRows(
    sides
      ? [
          [t('voucher.debit'), formatMoney(debit)],
          [t('voucher.credit'), formatMoney(credit)],
          [t('journal.difference'), formatMoney(Math.abs(debit - credit))],
        ]
      : [[t('table.total'), formatMoney(total)]],
  );

  const checkLines = (_rule: unknown, value: VoucherLine[]) => {
    const problem = linesProblem({ ...form.getFieldsValue(true), lines: value });
    if (!problem) return Promise.resolve();
    const amount = 'amount' in problem ? formatMoney(problem.amount) : undefined;
    return Promise.reject(new Error(t(`journal.problem.${problem.key}`, { ...problem, amount })));
  };

  const askTemplateName = (values: VoucherFormValues) =>
    new Promise<string>((resolve, reject) =>
      setNaming({
        save: async (name) => {
          const { Voucher } = await saveBoth.mutateAsync({ name, values });
          resolve(Voucher.Code);
        },
        cancel: () => {
          setNaming(undefined);
          reject(new Error());
        },
      }),
    );

  const saveVoucher = async (values: VoucherFormValues) => {
    try {
      return (await save.mutateAsync({ values, saved })).Code;
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  const submit = async (values: VoucherFormValues, action: string) => {
    const code = await (action === 'template' ? askTemplateName(values) : saveVoucher(values));
    void message.success(t('document.savedPending', { code }));
    if (action === 'another') form.setFieldsValue(nextVoucher(values));
    else void navigate(JOURNAL_PENDING, { replace: true });
  };

  return (
    <>
      <FormPageLayout<VoucherFormValues>
        form={form}
        initialValues={initial}
        title={title}
        crumbs={[title]}
        subTitle={t('document.formSubtitle', { unit: bu.name })}
        backTo={saved ? JOURNAL_PENDING : JOURNAL_LOCATION}
        cancelTo={saved ? JOURNAL_PENDING : JOURNAL_LOCATION}
        saving={save.isPending}
        onSubmit={submit}
        submitActions={[
          {
            key: 'save',
            label: t('common.save'),
            icon: <AppIcon name="save" />,
            variant: 'primary',
            hidden: saved ? !access.edit : !access.create,
          },
          {
            key: 'another',
            label: t('document.saveAnother'),
            description: t('document.saveAnotherHint'),
            icon: <AppIcon name="plus" />,
            hidden: !!saved || !access.create,
          },
          {
            key: 'template',
            label: t('journal.saveWithTemplate'),
            description: t('journal.saveWithTemplateHint'),
            icon: <AppIcon name="copy" />,
            hidden: !!saved || !access.create,
          },
        ]}
        totals={totals}
        phoneTabs
        steps={[
          {
            key: 'details',
            label: t('common.details'),
            fields: DETAIL_FIELDS,
            summary: [
              t(`journal.type_${type}`),
              formatDate(date),
              nameIn(branches, branchId),
              isCash(type) ? nameIn(cashAccounts, cashId) : nameIn(bankAccounts, bankId),
            ]
              .filter(Boolean)
              .join(' · '),
            sections: [
              ...(saved
                ? []
                : [
                    {
                      key: 'template',
                      content: (
                        <TemplateFields
                          type={type}
                          cashAccounts={cashAccounts}
                          bankAccounts={bankAccounts}
                        />
                      ),
                    },
                  ]),
              {
                key: 'voucher',
                content: (
                  <VoucherFields
                    type={type}
                    saved={saved}
                    cashAccounts={cashAccounts}
                    bankAccounts={bankAccounts}
                    bankLedgerOf={bankLedgerOf}
                    ledgerId={ledgerId}
                  />
                ),
              },
            ],
          },
          {
            key: 'lines',
            label: t('journal.lines'),
            fields: ['lines'],
            summary: t('journal.accountCount', { count: lines.length }),
            count: lines.length,
            sections: [
              {
                key: 'lines',
                content: (
                  <LinesSection
                    title={t('journal.lines')}
                    description={t(
                      `journal.linesHint_${sides ? 'sides' : isReceive(type) ? 'receive' : 'payment'}`,
                    )}
                    keyboardHint={t('journal.linesKeys')}
                    name="lines"
                    rules={[{ validator: checkLines }]}
                  >
                    <VoucherLines
                      key={type}
                      type={type}
                      needsAccount={!sides && !ledgerId}
                      excludedId={sides ? undefined : ledgerId}
                      branchId={branchId}
                      date={date}
                    />
                  </LinesSection>
                ),
              },
            ],
          },
          {
            key: 'review',
            label: t('common.review'),
            inTab: 'details',
            sections: [
              {
                key: 'notes',
                content: (
                  <FieldSection title={t('document.sectionNotes')} columns={2}>
                    <Field
                      wide
                      name="ManualNarration"
                      label={t('voucher.narration')}
                      rules={sides ? required('voucher.narration', true) : undefined}
                    >
                      <Input maxLength={TEXT_MAX} />
                    </Field>
                    <Field wide name="Remarks" label={t('document.remarks')}>
                      <Input maxLength={TEXT_MAX} />
                    </Field>
                  </FieldSection>
                ),
              },
            ],
          },
        ]}
      />
      <TemplateNameModal
        open={!!naming}
        naming={
          naming && {
            title: t('journal.saveWithTemplate'),
            text: t('journal.saveWithTemplateHint'),
            onSubmit: naming.save,
          }
        }
        onClose={() => naming?.cancel()}
      />
    </>
  );
}
