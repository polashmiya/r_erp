import { App, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { useRequired } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { Field, FieldGrid, FormModal } from '@/shared/ui';
import { useCreateBankBranch } from '../api';
import { BANK_TEXT_MAX } from '../constants';
import type { AccountsOption, BankBranchFormValues } from '../types';

const OTHER_FIELDS = ['RoutingNo', 'District', 'BankBranchCode', 'BranchAddress'] as const;

export function BranchModal({
  open,
  bank,
  onClose,
  onCreated,
}: {
  open: boolean;
  bank: AccountsOption;
  onClose: () => void;
  onCreated: (branchId: number) => void;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const required = useRequired();
  const create = useCreateBankBranch();

  const submit = async (values: BankBranchFormValues) => {
    try {
      const branch = await create.mutateAsync({ bankId: bank.value, values });
      onCreated(branch.Id);
      void message.success(t('master.created', { name: branch.Name }));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormModal<BankBranchFormValues>
      open={open}
      onClose={onClose}
      title={t('bankAccount.newBranch')}
      subtitle={bank.label}
      submitText={t('master.create')}
      onSubmit={submit}
    >
      <FieldGrid columns={2}>
        <Field
          name="BankBranchName"
          label={t('bankAccount.branch')}
          rules={required('bankAccount.branch', true)}
          className="erp-field-span-2"
        >
          <Input maxLength={BANK_TEXT_MAX} autoFocus />
        </Field>
        {OTHER_FIELDS.map((name) => (
          <Field key={name} name={name} label={t(`bankAccount.${name}`)}>
            <Input maxLength={BANK_TEXT_MAX} />
          </Field>
        ))}
      </FieldGrid>
    </FormModal>
  );
}
