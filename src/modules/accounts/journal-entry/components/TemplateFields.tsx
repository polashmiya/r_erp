import { App, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { useAttempt } from '@/kits/documents';
import { OptionSelect, useBranchOptions, type OptionSource } from '@/kits/lookups';
import { useDisclosure } from '@/shared/hooks';
import { ActionGroup, AppIcon, Field, FieldSection, useConfirm, usePhoneForm } from '@/shared/ui';
import { useDeleteTemplate, useFetchTemplate, useSaveTemplate, useTemplates } from '../api';
import { NO_ENTRY, templateValues } from '../request';
import type { VoucherFormValues, VoucherType } from '../types';
import { TemplateNameModal, type TemplateNaming } from './TemplateNameModal';

const known = (source: OptionSource, id?: number) =>
  source.data?.some((item) => item.value === id) ? id : undefined;

export function TemplateFields({
  type,
  cashAccounts,
  bankAccounts,
}: {
  type: VoucherType;
  cashAccounts: OptionSource;
  bankAccounts: OptionSource;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const confirm = useConfirm();
  const phoneForm = usePhoneForm();
  const attempt = useAttempt();
  const form = Form.useFormInstance<VoucherFormValues>();
  const templateId = Form.useWatch('TemplateId', { form, preserve: true });
  const branches = useBranchOptions();
  const templates = useTemplates(type);
  const fetchTemplate = useFetchTemplate();
  const save = useSaveTemplate();
  const remove = useDeleteTemplate();
  const naming = useDisclosure<TemplateNaming>();
  const current = templates.data?.find((item) => item.value === templateId);

  const choose = async (id?: number) => {
    const replace =
      !form.getFieldValue('lines').length ||
      (await confirm({
        title: t('journal.replaceTitle'),
        description: t('journal.replaceText'),
        okText: t('journal.replace'),
      }));
    if (!replace) return;
    if (!id) return form.setFieldsValue(NO_ENTRY);
    await attempt(async () => {
      const values = templateValues(await fetchTemplate(id));
      form.setFieldsValue({
        ...values,
        BranchId: known(branches, values.BranchId),
        CashAccountId: known(cashAccounts, values.CashAccountId),
        BankAccountId: known(bankAccounts, values.BankAccountId),
      });
    });
  };

  const submitName = (id?: number) => async (name: string) => {
    const saved = await save.mutateAsync({ id, name, values: form.getFieldsValue(true) });
    form.setFieldValue('TemplateId', saved.TemplateId);
    void message.success(t(id ? 'master.updated' : 'master.created', { name: saved.TemplateName }));
  };

  const removeCurrent = (id: number, name: string) =>
    attempt(async () => {
      await remove.mutateAsync(id);
      form.setFieldsValue(NO_ENTRY);
      void message.success(t('journal.deleted', { code: name }));
    });

  return (
    <FieldSection title={t('journal.template')} description={t('journal.templateHint')} columns={2}>
      <Field wide label={t('journal.template')} htmlFor="voucher-template">
        <OptionSelect
          id="voucher-template"
          source={templates}
          placeholder={t('journal.noTemplate')}
          value={templateId}
          onChange={(id) => void choose(id)}
        />
      </Field>
      <Field wide label={phoneForm ? undefined : ' '}>
        <ActionGroup
          actions={[
            {
              key: 'create',
              label: t('journal.templateSave'),
              icon: <AppIcon name="copy" />,
              onClick: () =>
                naming.onOpen({
                  title: t('journal.templateSave'),
                  text: t('journal.templateSaveText'),
                  onSubmit: submitName(),
                }),
            },
            {
              key: 'update',
              label: t('journal.templateUpdate'),
              icon: <AppIcon name="edit" />,
              hidden: !current,
              onClick: () =>
                naming.onOpen({
                  title: t('journal.templateUpdate'),
                  text: t('journal.templateUpdateText'),
                  name: current?.label,
                  onSubmit: submitName(current?.value),
                }),
            },
            {
              key: 'delete',
              label: t('journal.templateDelete'),
              icon: <AppIcon name="delete" />,
              variant: 'danger',
              hidden: !current,
              confirm: {
                title: t('journal.templateDeleteTitle', { name: current?.label }),
                description: t('journal.templateDeleteText'),
                okText: t('journal.templateDelete'),
                danger: true,
              },
              onClick: () => current && removeCurrent(current.value, current.label),
            },
          ]}
        />
      </Field>
      <TemplateNameModal open={naming.open} naming={naming.data} onClose={naming.onClose} />
    </FieldSection>
  );
}
