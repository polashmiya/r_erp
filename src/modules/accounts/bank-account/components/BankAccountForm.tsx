import { App, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, FormPageLayout } from '@/shared/ui';
import { useSaveBankAccount } from '../api';
import { BANK_ACCOUNT_CREATE, BANK_ACCOUNT_LOCATION } from '../constants';
import { NEW_BANK_ACCOUNT, toBankAccountForm } from '../request';
import type { BankAccountDto, BankAccountFormValues } from '../types';
import { BankAccountFields } from './BankAccountFields';

export function BankAccountForm({ row }: { row?: BankAccountDto }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const goBack = useGoBack(BANK_ACCOUNT_LOCATION);
  const bu = useBu();
  const access = usePermission(BANK_ACCOUNT_LOCATION);
  const [form] = Form.useForm<BankAccountFormValues>();
  const save = useSaveBankAccount();
  const title = row
    ? t('bankAccount.editTitle', { name: row.BankAccHolderName })
    : t('bankAccount.createTitle');

  const submit = async (values: BankAccountFormValues, action: string) => {
    try {
      const { BankAccHolderName: name } = await save.mutateAsync({ row, values });
      void message.success(t(row ? 'master.updated' : 'master.created', { name }));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
    if (action !== 'another') {
      goBack();
      return;
    }
    form.resetFields();
    void navigate(BANK_ACCOUNT_CREATE, { replace: true });
  };

  return (
    <FormPageLayout<BankAccountFormValues>
      form={form}
      initialValues={row ? toBankAccountForm(row) : NEW_BANK_ACCOUNT}
      title={title}
      crumbs={[title]}
      subTitle={t('bankAccount.formSubtitle', { unit: bu.name })}
      backTo={BANK_ACCOUNT_LOCATION}
      cancelTo={BANK_ACCOUNT_LOCATION}
      saving={save.isPending}
      onSubmit={submit}
      submitActions={[
        {
          key: 'save',
          label: row ? t('master.save') : t('master.create'),
          icon: <AppIcon name="save" />,
          variant: 'primary',
          hidden: row ? !access.edit : !access.create,
        },
        {
          key: 'another',
          label: t('master.createAnother'),
          icon: <AppIcon name="plus" />,
          description: t('common.saveNewHint'),
          hidden: !!row || !access.create,
        },
      ]}
      sections={[{ key: 'account', content: <BankAccountFields saved={row} /> }]}
    />
  );
}
