import { App, Form } from 'antd';
import { useTranslation } from 'react-i18next';
import { messageOf } from '@/kits/master-data';
import { useGoBack } from '@/shared/hooks';
import { useBu, usePermission } from '@/shared/session';
import { AppIcon, FormPageLayout } from '@/shared/ui';
import { useCounters, useSaveCounterMessage } from '../api';
import { COUNTER_MESSAGE_LOCATION } from '../constants';
import type { CounterMessageDto, CounterMessageFormValues } from '../types';
import { CounterFields } from './CounterFields';
import { MessageFields } from './MessageFields';

const NEW_VALUES: CounterMessageFormValues = {
  MessageText: '',
  isActive: true,
  scope: 'selected',
  SelectedCounterIds: [],
};

const toFormValues = (row: CounterMessageDto): CounterMessageFormValues => ({
  MessageText: row.MessageText,
  isActive: row.isActive,
  scope: row.IsAllCounters ? 'all' : 'selected',
  SelectedCounterIds: row.AssignedCounterIds,
});

export function CounterMessageForm({ row }: { row?: CounterMessageDto }) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const bu = useBu();
  const access = usePermission(COUNTER_MESSAGE_LOCATION);
  const goBack = useGoBack(COUNTER_MESSAGE_LOCATION);
  const [form] = Form.useForm<CounterMessageFormValues>();
  const counters = useCounters();
  const save = useSaveCounterMessage();
  const title = row
    ? t('counterMessage.editTitle', { code: row.MessageCode })
    : t('counterMessage.createTitle');

  const submit = async (values: CounterMessageFormValues, action: string) => {
    try {
      const saved = await save.mutateAsync({ row, values, counters: counters.data ?? [] });
      void message.success(
        t(row ? 'master.updated' : 'master.created', { name: saved.MessageCode }),
      );
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
    if (action === 'another') form.resetFields();
    else goBack();
  };

  return (
    <FormPageLayout<CounterMessageFormValues>
      form={form}
      initialValues={row ? toFormValues(row) : NEW_VALUES}
      title={title}
      crumbs={[title]}
      subTitle={t('counterMessage.formSubtitle', { unit: bu.name })}
      backTo={COUNTER_MESSAGE_LOCATION}
      cancelTo={COUNTER_MESSAGE_LOCATION}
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
      sections={[
        { key: 'message', content: <MessageFields /> },
        {
          key: 'counters',
          content: <CounterFields source={counters} messageId={row?.MessageID} />,
        },
      ]}
    />
  );
}
