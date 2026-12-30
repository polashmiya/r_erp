import { App, Input } from 'antd';
import { useTranslation } from 'react-i18next';
import { useRequired } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { Field, FormModal } from '@/shared/ui';
import { TEMPLATE_NAME_MAX } from '../constants';

export interface TemplateNaming {
  title: string;
  text: string;
  name?: string;
  onSubmit: (name: string) => Promise<void>;
}

export function TemplateNameModal({
  open,
  naming,
  onClose,
}: {
  open: boolean;
  naming?: TemplateNaming;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const required = useRequired();

  const submit = async ({ TemplateName }: { TemplateName: string }) => {
    try {
      await naming!.onSubmit(TemplateName);
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormModal<{ TemplateName: string }>
      open={open}
      title={naming?.title}
      subtitle={naming?.text}
      onSubmit={submit}
      onClose={onClose}
    >
      <Field
        name="TemplateName"
        label={t('journal.templateName')}
        initialValue={naming?.name}
        rules={required('journal.templateName', true)}
      >
        <Input maxLength={TEMPLATE_NAME_MAX} autoFocus />
      </Field>
    </FormModal>
  );
}
