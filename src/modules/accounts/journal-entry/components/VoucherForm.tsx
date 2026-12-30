import { App, Form } from 'antd';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { toItems } from '@/kits/lookups';
import { messageOf } from '@/kits/master-data';
import type { VoucherDto } from '@/kits/vouchers';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, DetailSection, FormPageLayout } from '@/shared/ui';
import { formatMoney } from '@/shared/utils';
import {
  useBankAccounts,
  useCashAccounts,
  useCreateTemplateAndVoucher,
  useSaveVoucher,
} from '../api';
import { JOURNAL_LOCATION, JOURNAL_PENDING, OVERDRAFT_TYPE, VOUCHER } from '../constants';
import { hasSides, isBank, isCash, isReceive, linesProblem } from '../lines';
import { newVoucher, nextVoucher, toVoucherValues } from '../request';
import type { VoucherFormValues, VoucherLine } from '../types';
import { TemplateFields } from './TemplateFields';
import { TemplateNameModal } from './TemplateNameModal';
import { VoucherFields } from './VoucherFields';
import { VoucherLines } from './VoucherLines';

interface Naming {
  save: (name: string) => Promise<void>;
  cancel: () => void;
}

export function VoucherForm({ saved }: { saved?: VoucherDto }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const bu = useBu();
  const access = usePermission(JOURNAL_LOCATION);
  const [form] = Form.useForm<VoucherFormValues>();
  const [initial] = useState(() => (saved ? toVoucherValues(saved) : newVoucher()));
  const [checked, setChecked] = useState(false);
  const [naming, setNaming] = useState<Naming>();
  const save = useSaveVoucher();
  const saveBoth = useCreateTemplateAndVoucher();

  const type = Form.useWatch('VoucherTypeId', form) ?? initial.VoucherTypeId;
  const cashId = Form.useWatch('CashAccountId', form);
  const bankId = Form.useWatch('BankAccountId', form);
  const branchId = Form.useWatch('BranchId', form);
  const date = Form.useWatch('TransactionDate', form);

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

  const checkLines = (_rule: unknown, lines: VoucherLine[]) => {
    setChecked(true);
    const problem = linesProblem({ ...form.getFieldsValue(true), lines });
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
    if (action === 'another') {
      setChecked(false);
      form.setFieldsValue(nextVoucher(values));
    } else void navigate(JOURNAL_PENDING, { replace: true });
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
        sections={[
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
          {
            key: 'lines',
            content: (
              <DetailSection
                title={t('journal.lines')}
                description={t(
                  `journal.linesHint_${sides ? 'sides' : isReceive(type) ? 'receive' : 'payment'}`,
                )}
              >
                <Form.Item
                  name="lines"
                  className="erp-lines__field"
                  rules={[{ validator: checkLines }]}
                  validateTrigger={checked ? 'onChange' : 'onSubmit'}
                >
                  <VoucherLines
                    key={type}
                    type={type}
                    needsAccount={!sides && !ledgerId}
                    excludedId={sides ? undefined : ledgerId}
                    branchId={branchId}
                    date={date}
                  />
                </Form.Item>
              </DetailSection>
            ),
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
