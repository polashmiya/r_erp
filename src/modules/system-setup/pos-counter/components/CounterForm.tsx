import { App, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, FieldSection, FormPageLayout } from '@/shared/ui';
import { useSaveCounter } from '../api';
import { POS_COUNTER_LOCATION } from '../constants';
import { NEW_COUNTER, toCounterCopy, toCounterForm } from '../request';
import type { PosCounterDetailsDto, PosCounterFormValues } from '../types';
import { CounterFields } from './CounterFields';
import { CounterUsersField } from './CounterUsersField';

function initialValues(row?: PosCounterDetailsDto, copyOf?: PosCounterDetailsDto) {
  if (row) return toCounterForm(row);
  return copyOf ? toCounterCopy(copyOf) : NEW_COUNTER;
}

export function CounterForm({
  row,
  copyOf,
}: {
  row?: PosCounterDetailsDto;
  copyOf?: PosCounterDetailsDto;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const goBack = useGoBack(POS_COUNTER_LOCATION);
  const bu = useBu();
  const access = usePermission(POS_COUNTER_LOCATION);
  const [form] = Form.useForm<PosCounterFormValues>();
  const save = useSaveCounter();
  const title = row
    ? t('posCounter.editTitle', { name: row.CounterName })
    : t('posCounter.createTitle');

  const submit = async (values: PosCounterFormValues, action: string) => {
    try {
      const saved = await save.mutateAsync({ row, values });
      void message.success(
        t(row ? 'master.updated' : 'master.created', { name: saved.CounterName }),
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
    if (action === 'another') form.resetFields(['CounterName', 'IsActive', 'UserIds']);
    else goBack();
  };

  return (
    <FormPageLayout<PosCounterFormValues>
      form={form}
      initialValues={initialValues(row, copyOf)}
      title={title}
      crumbs={[title]}
      subTitle={t('posCounter.formSubtitle', { unit: bu.name })}
      backTo={POS_COUNTER_LOCATION}
      cancelTo={POS_COUNTER_LOCATION}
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
          description: t('posCounter.anotherHint'),
          hidden: !!row || !access.create,
        },
      ]}
      sections={[
        {
          key: 'details',
          content: <CounterFields code={row?.CounterCode} saved={row ?? copyOf} />,
        },
        {
          key: 'users',
          content: (
            <FieldSection title={t('posCounter.sectionUsers')} columns={1}>
              <CounterUsersField saved={row?.Users} required />
            </FieldSection>
          ),
        },
      ]}
    />
  );
}
