import { App, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { filesOf } from '@/kits/attachments';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, FormPageLayout } from '@/shared/ui';
import { useSaveWallet, useUploadWalletFile } from '../api';
import { WALLET_CREATE, WALLET_LOCATION, walletEditPath } from '../constants';
import { NEW_WALLET, toWalletCopy, toWalletForm } from '../request';
import type { WalletDto, WalletFormValues } from '../types';
import { WalletBasicFields } from './WalletBasicFields';
import { WalletOtherFields, WalletRuleFields } from './WalletRuleFields';
import { WalletSettlementFields } from './WalletSettlementFields';

function initialValues(row?: WalletDto, copyOf?: WalletDto) {
  if (row) return toWalletForm(row);
  return copyOf ? toWalletCopy(copyOf) : NEW_WALLET;
}

export function WalletForm({ row, copyOf }: { row?: WalletDto; copyOf?: WalletDto }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const goBack = useGoBack(WALLET_LOCATION);
  const bu = useBu();
  const access = usePermission(WALLET_LOCATION);
  const [form] = Form.useForm<WalletFormValues>();
  const save = useSaveWallet();
  const upload = useUploadWalletFile();
  const title = row ? t('wallet.editTitle', { name: row.WalletName }) : t('wallet.createTitle');

  const saveWallet = async (values: WalletFormValues) => {
    try {
      const saved = await save.mutateAsync({ row, values });
      void message.success(
        t(row ? 'master.updated' : 'master.created', { name: saved.WalletName }),
      );
      return saved.WalletId;
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  const submit = async (values: WalletFormValues, action: string) => {
    const walletId = await saveWallet(values);
    const file = filesOf(values.files).at(-1);
    if (file) {
      try {
        await upload.mutateAsync({ walletId, file });
      } catch (error) {
        const reason = messageOf(error, t('master.failed'));
        void message.error(t('attachments.uploadFailed', { reason }));
        void navigate(walletEditPath(walletId), { replace: true });
        return;
      }
    }
    if (action !== 'another') {
      goBack();
      return;
    }
    form.resetFields();
    void navigate(WALLET_CREATE, { replace: true });
  };

  return (
    <FormPageLayout<WalletFormValues>
      form={form}
      initialValues={initialValues(row, copyOf)}
      title={title}
      crumbs={[title]}
      subTitle={t('wallet.formSubtitle', { unit: bu.name })}
      backTo={WALLET_LOCATION}
      cancelTo={WALLET_LOCATION}
      saving={save.isPending || upload.isPending}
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
      sections={[
        { key: 'basic', content: <WalletBasicFields /> },
        { key: 'settlement', content: <WalletSettlementFields saved={row ?? copyOf} /> },
        { key: 'rules', content: <WalletRuleFields /> },
        { key: 'other', content: <WalletOtherFields row={row} /> },
      ]}
    />
  );
}
