import { Form, InputNumber, Segmented } from 'antd';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Field, FormModal } from '@/shared/ui';
import type { BatchChange } from '../calculation';
import { PERCENT_MAX } from '../constants';
import type { VatMode } from '../types';

const MODES: BatchChange['mode'][] = ['percent', 'amount', 'split'];

export function BatchModal({
  open,
  count,
  vatMode,
  onApply,
  onClose,
}: {
  open: boolean;
  count: number;
  vatMode: VatMode;
  onApply: (change: BatchChange) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm<BatchChange>();
  const field = Form.useWatch('field', form);
  const mode = Form.useWatch('mode', form);
  const initialValues = useMemo<Partial<BatchChange>>(
    () => ({ field: 'Discount', mode: 'percent' }),
    [],
  );
  const capped = mode === 'percent' && field !== 'OtherCost';

  return (
    <FormModal<BatchChange>
      open={open}
      onClose={onClose}
      form={form}
      initialValues={initialValues}
      title={t('purchaseReceive.batchTitle')}
      subtitle={t('purchaseReceive.batchFor', { count })}
      submitText={t('purchaseReceive.apply')}
      onSubmit={onApply}
    >
      <Field name="field" label={t('purchaseReceive.batchField')}>
        <Segmented
          block
          options={[
            { value: 'Discount', label: t('purchaseReceive.discount') },
            ...(vatMode ? [{ value: 'Vat', label: t('purchaseReceive.vat') }] : []),
            { value: 'OtherCost', label: t('purchaseReceive.otherCost') },
          ]}
        />
      </Field>
      <Field
        name="mode"
        label={t('purchaseReceive.batchMode')}
        extra={mode && t(`purchaseReceive.modeHint.${mode}`)}
      >
        <Segmented
          block
          options={MODES.map((value) => ({ value, label: t(`purchaseReceive.mode.${value}`) }))}
        />
      </Field>
      <Field
        name="value"
        label={t('purchaseReceive.batchValue')}
        rules={[
          {
            required: true,
            message: t('field.required', { label: t('purchaseReceive.batchValue') }),
          },
          ...(capped
            ? [
                {
                  type: 'number' as const,
                  max: PERCENT_MAX,
                  message: t('field.max', { max: PERCENT_MAX }),
                },
              ]
            : []),
        ]}
      >
        <InputNumber<number> min={0} controls={false} className="erp-w-full" />
      </Field>
    </FormModal>
  );
}
