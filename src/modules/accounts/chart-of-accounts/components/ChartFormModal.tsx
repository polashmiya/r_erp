import { Alert, App, Form, Input } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useRequired } from '@/kits/documents';
import { messageOf } from '@/kits/master-data';
import { AppSelect, Field, FormModal } from '@/shared/ui';
import { useChart, useSaveChartNode } from '../api';
import { childType, lockOf, nodeText, parentChoices } from '../tree';
import type { ChartFormValues, ChartTarget } from '../types';

export function ChartFormModal({
  open,
  target: { parent, node },
  onClose,
}: {
  open: boolean;
  target: ChartTarget;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { message } = App.useApp();
  const required = useRequired();
  const [form] = Form.useForm<ChartFormValues>();
  const chart = useChart();
  const save = useSaveChartNode();
  const type = childType(parent);
  const lock = node ? lockOf(node) : null;
  const canMove = !!node && !lock;
  const initialValues = useMemo<ChartFormValues>(
    () => ({ parentId: parent.id, name: node?.name ?? '', code: node?.code ?? '' }),
    [parent, node],
  );

  const submit = async (values: ChartFormValues) => {
    try {
      await save.mutateAsync({ type, node, values: { ...initialValues, ...values } });
      void message.success(t(node ? 'master.updated' : 'master.created', { name: values.name }));
    } catch (error) {
      void message.error(messageOf(error, t('master.failed')));
      throw error;
    }
  };

  return (
    <FormModal<ChartFormValues>
      open={open}
      onClose={onClose}
      title={t(`chart.${node ? 'edit' : 'new'}.${type}`)}
      subtitle={[...parent.parents, parent].map(nodeText).join(' › ')}
      form={form}
      initialValues={initialValues}
      submitText={t(node ? 'master.save' : 'master.create')}
      addAnotherText={node ? undefined : t('master.createAnother')}
      onSubmit={submit}
    >
      {canMove && (
        <Field
          name="parentId"
          label={t(`chart.type.${parent.type}`)}
          rules={required(`chart.type.${parent.type}`)}
        >
          <AppSelect
            showSearch
            optionFilterProp="label"
            options={parentChoices(chart.data ?? [], node)}
          />
        </Field>
      )}
      <Field name="name" label={t('chart.name')} rules={required('chart.name', true)}>
        <Input disabled={!!lock} autoFocus={!lock} />
      </Field>
      <Field
        name="code"
        label={t('chart.code')}
        extra={node ? undefined : t('chart.codeAuto')}
        rules={node && required('chart.code', true)}
      >
        <Input autoFocus={!!lock} />
      </Field>
      {lock && <Alert type="info" showIcon title={t(`chart.lock.${lock}`)} />}
    </FormModal>
  );
}
