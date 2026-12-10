import { App, type FormInstance } from 'antd';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FormModal } from '@/shared/ui';
import type { MasterRecord } from './client-list';
import type { CrudApi } from './crud-api';
import { messageOf } from './message';

export interface MasterFormModalProps<Row, Values> {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: ReactNode;
  form: FormInstance<Values>;
  api: CrudApi<Row, Values>;
  record: MasterRecord<Row>;
  row?: Row;
  initialValues: Partial<Values>;
  children: ReactNode;
}

export function MasterFormModal<Row, Values extends object>({
  open,
  onClose,
  title,
  subtitle,
  form,
  api,
  record,
  row,
  initialValues,
  children,
}: MasterFormModalProps<Row, Values>) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const save = api.useSave();

  const submit = async (values: Values) => {
    try {
      const saved = await save.mutateAsync({ row, values });
      void message.success(
        t(row ? 'master.updated' : 'master.created', { name: record.name(saved) }),
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormModal<Values>
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      form={form}
      initialValues={initialValues}
      submitText={row ? t('master.save') : t('master.create')}
      addAnotherText={row ? undefined : t('master.createAnother')}
      onSubmit={submit}
    >
      {children}
    </FormModal>
  );
}
